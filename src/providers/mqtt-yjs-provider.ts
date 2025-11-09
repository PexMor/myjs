// MQTT Y.js Provider with encryption, fragmentation, rate limiting, and reliable delivery
import * as Y from 'yjs'
import mqtt from 'mqtt'
import type { MqttClient, IClientOptions } from 'mqtt'
import {
  deriveAesKey,
  decodeSharedSecret,
  randBytes,
  hex,
  hexToBytes,
  eqU8,
  concatU8,
  concatManyU8
} from '../utils/crypto'
import { openDb, idbPut, idbGet, idbGetAll, idbDelete } from '../utils/idb'
import { buildHeader, parseHeader, Kind, getHeaderSize } from '../utils/binary'

const PROTO_V = 1
const HDR_BYTES = getHeaderSize()

export type ProviderOptions = {
  docId: string
  url: string
  mqtt?: IClientOptions
  maxChunkBytes?: number // Default: 64 KiB
  bytesPerSecond?: number // Default: 200 KiB/s
  burstBytes?: number // Default: 400 KiB
  qos?: 0 | 1 | 2
  ns?: string // Namespace, default: 'yjs'
  sharedSecret: string // base32 or base58
  sharedSecretEncoding?: 'base32' | 'base58'
  presenceMs?: number // Default: 15_000
  log?: (...args: any[]) => void
}

type OutboxRow = {
  idHex: string
  kind: Kind
  ts: number
  cipher: Uint8Array
  iv12: Uint8Array
  total: number
  pendingPeers: string[]
  retryAt: number
  retry: number
}

export class MqttYjsProvider {
  public readonly doc: Y.Doc
  public readonly clientId8: Uint8Array
  public connected = false

  private client!: MqttClient
  private readonly topicFrames: string
  private readonly qos: 0 | 1 | 2
  private readonly log: (...args: any[]) => void

  private readonly maxChunkBytes: number
  private readonly refillPerSec: number
  private readonly burst: number
  private tokens: number
  private tokenTimer?: number

  private readonly inbound = new Map<
    string,
    {
      kind: Kind
      total: number
      iv: Uint8Array
      from: string
      chunks: (Uint8Array | undefined)[]
      count: number
      timeout: number
    }
  >()

  private readonly peers = new Map<string, number>()
  private presenceTimer?: number
  private presenceMs: number

  private readonly hkdfInfo = new TextEncoder().encode('mqtt-yjs-v1')
  private aesKeyPromise: Promise<CryptoKey>

  private dbPromise: Promise<IDBDatabase>

  private readonly onDocUpdate = (update: Uint8Array) => {
    this.enqueueEncryptedMessage(0, update)
  }

  constructor(doc: Y.Doc, opts: ProviderOptions) {
    if (!opts.sharedSecret) throw new Error('sharedSecret is required')
    this.doc = doc
    this.log = opts.log ?? ((...a) => console.debug('[MqttYjs]', ...a))

    const ns = opts.ns ?? 'yjs'
    this.topicFrames = `${ns}/${opts.docId}/frames`
    this.qos = opts.qos ?? 1

    this.maxChunkBytes = Math.max(1024 + HDR_BYTES, opts.maxChunkBytes ?? 64 * 1024)
    this.refillPerSec = Math.max(4 * 1024, opts.bytesPerSecond ?? 200 * 1024)
    this.burst = Math.max(this.refillPerSec, opts.burstBytes ?? 400 * 1024)
    this.tokens = this.burst

    this.presenceMs = opts.presenceMs ?? 15_000

    this.clientId8 = crypto.getRandomValues(new Uint8Array(8))

    const secretBytes = decodeSharedSecret(opts.sharedSecret, opts.sharedSecretEncoding)
    const salt = new TextEncoder().encode(opts.docId)
    this.aesKeyPromise = deriveAesKey(secretBytes, salt, this.hkdfInfo)

    this.dbPromise = openDb(`mqtt-yjs-${opts.docId}`)

    const mqttOpts: IClientOptions = {
      clean: true,
      reconnectPeriod: 1000,
      ...opts.mqtt,
      clientId: opts.mqtt?.clientId ?? `yjs-${hex(randBytes(6))}`
    }
    this.client = mqtt.connect(opts.url, mqttOpts)
    this.bindMqtt()

    this.doc.on('update', this.onDocUpdate)
  }

  destroy() {
    this.doc.off('update', this.onDocUpdate)
    this.connected = false
    try {
      this.client?.end(true)
    } catch {}
    if (this.tokenTimer) {
      clearInterval(this.tokenTimer as any)
      this.tokenTimer = undefined
    }
    if (this.presenceTimer) {
      clearInterval(this.presenceTimer as any)
      this.presenceTimer = undefined
    }
    for (const [, v] of this.inbound) clearTimeout(v.timeout)
    this.inbound.clear()
  }

  getPeerCount(): number {
    return this.peers.size
  }

  // MQTT wiring
  private bindMqtt() {
    this.client.on('connect', async () => {
      this.connected = true
      this.log('connected')
      this.client.subscribe(this.topicFrames, { qos: this.qos }, (err) => {
        if (err) this.log('subscribe error', err)
      })

      if (!this.tokenTimer) {
        this.tokenTimer = setInterval(() => {
          const step = this.refillPerSec / 10
          this.tokens = Math.min(this.burst, this.tokens + step)
          this.pumpOutbox()
        }, 100) as any
      }

      if (!this.presenceTimer) {
        this.presenceTimer = setInterval(() => this.sendPresence(), this.presenceMs) as any
      }
      this.sendPresence()

      this.requestSync()
      this.resumeQueuedSends().catch((e) => this.log('resume error', e))
    })

    this.client.on('reconnect', () => this.log('reconnect…'))
    this.client.on('close', () => {
      this.connected = false
      this.log('closed')
    })
    this.client.on('error', (err) => this.log('mqtt error', err))
    this.client.on('message', (_topic, payload) => this.handleFrame(payload))
  }

  // Presence
  private async sendPresence() {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const key = await this.aesKeyPromise
    const nowSec = Math.floor(Date.now() / 1000)
    const plain = new Uint8Array(new TextEncoder().encode(JSON.stringify({ t: nowSec })))
    const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain as BufferSource))
    const msgId16 = randBytes(16)
    const hdr = buildHeader({
      v: PROTO_V,
      kind: 4,
      flags: 0,
      id16: msgId16,
      idx: 0,
      total: 1,
      from8: this.clientId8,
      tsSec: nowSec,
      iv12: iv
    })
    const frame = concatU8(hdr, cipher)
    this.publish(this.topicFrames, frame)
  }

  private notePeerSeen(peer8: Uint8Array) {
    const hexId = hex(peer8)
    this.peers.set(hexId, Date.now())
    const cutoff = Date.now() - this.presenceMs * 3
    for (const [k, t] of this.peers) if (t < cutoff) this.peers.delete(k)
  }

  // Sync
  private async requestSync() {
    const sv = Y.encodeStateVector(this.doc)
    await this.enqueueEncryptedMessage(2, sv)
  }

  private async handleSyncReq(plain: Uint8Array) {
    try {
      const diff = Y.encodeStateAsUpdate(this.doc, plain)
      await this.enqueueEncryptedMessage(1, diff)
    } catch (e) {
      this.log('sync-resp error', e)
    }
  }

  // Outbound
  private async enqueueEncryptedMessage(kind: 0 | 1 | 2, data: Uint8Array) {
    const key = await this.aesKeyPromise
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const tsSec = Math.floor(Date.now() / 1000)
    const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data as BufferSource))
    const msgId = randBytes(16)
    const idHex = hex(msgId)

    const pendingPeers = Array.from(this.peers.keys()).filter((p) => p !== hex(this.clientId8))

    const row: OutboxRow = {
      idHex,
      kind,
      ts: Date.now(),
      cipher,
      iv12: iv,
      total: Math.max(1, Math.ceil(cipher.length / (this.maxChunkBytes - HDR_BYTES))),
      pendingPeers,
      retryAt: Date.now(),
      retry: 0
    }
    const db = await this.dbPromise
    await idbPut(db, 'outbox', row)

    await this.sendChunksForRow(row, msgId, tsSec)
  }

  private async resumeQueuedSends() {
    const db = await this.dbPromise
    const rows = await idbGetAll<OutboxRow>(db, 'outbox')
    for (const row of rows) {
      const tsSec = Math.floor(row.ts / 1000)
      const msgId = hexToBytes(row.idHex)
      await this.sendChunksForRow(row, msgId, tsSec)
    }
    this.scheduleRetryTick()
  }

  private retryTimer?: number
  private scheduleRetryTick() {
    if (this.retryTimer) return
    this.retryTimer = window.setInterval(async () => {
      const db = await this.dbPromise
      const rows = await idbGetAll<OutboxRow>(db, 'outbox')
      const now = Date.now()
      for (const row of rows) {
        if (row.pendingPeers.length === 0) continue
        if (row.retryAt > now) continue
        row.retry++
        const delay = Math.min(60_000, 500 * Math.pow(2, Math.min(10, row.retry)))
        row.retryAt = now + delay
        await idbPut(db, 'outbox', row)
        const tsSec = Math.floor(row.ts / 1000)
        const msgId = hexToBytes(row.idHex)
        await this.sendChunksForRow(row, msgId, tsSec)
      }
    }, 1000)
  }

  private async sendChunksForRow(row: OutboxRow, msgId16: Uint8Array, tsSec: number) {
    const bodyMax = this.maxChunkBytes - HDR_BYTES
    for (let idx = 0; idx < row.total; idx++) {
      const off = idx * bodyMax
      const slice = row.cipher.subarray(off, Math.min(off + bodyMax, row.cipher.length))
      const hdr = buildHeader({
        v: PROTO_V,
        kind: row.kind as Kind,
        flags: 0,
        id16: msgId16,
        idx,
        total: row.total,
        from8: this.clientId8,
        tsSec,
        iv12: row.iv12
      })
      const frame = concatU8(hdr, slice)
      this.publish(this.topicFrames, frame)
    }
  }

  // Publish with rate limiting
  private outbox: { topic: string; payload: Uint8Array; qos: 0 | 1 | 2 }[] = []

  private publish(topic: string, payload: Uint8Array, qos: 0 | 1 | 2 = this.qos) {
    this.outbox.push({ topic, payload, qos })
    this.pumpOutbox()
  }

  private pumpOutbox() {
    if (!this.connected) return
    while (this.outbox.length > 0) {
      const next = this.outbox[0]
      const size = next.payload.byteLength
      if (this.tokens < size) break
      this.tokens -= size
      this.outbox.shift()
      try {
        this.client.publish(next.topic, next.payload as Buffer, { qos: next.qos, retain: false }, (err) => {
          if (err) this.log('publish error', err)
        })
      } catch (e) {
        this.log('publish threw', e)
      }
    }
  }

  // Inbound
  private async handleFrame(buf: Uint8Array) {
    if (buf.byteLength < HDR_BYTES) return
    const { header, body } = parseHeader(buf)
    if (header.v !== PROTO_V) return
    const fromHex = hex(header.from8)
    this.notePeerSeen(header.from8)

    if (eqU8(header.from8, this.clientId8)) return

    if (header.kind === 4) {
      return
    }

    if (header.kind === 3) {
      try {
        const key = await this.aesKeyPromise
        const plainBuf = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: header.iv12 as BufferSource },
          key,
          body as BufferSource
        )
        const txt = new TextDecoder().decode(new Uint8Array(plainBuf))
        const msg = JSON.parse(txt) as { id: string; to: string }
        if (msg.to !== hex(this.clientId8)) return
        await this.markAcked(msg.id, fromHex)
      } catch (e) {
        this.log('ack decrypt fail', e)
      }
      return
    }

    const idHex = hex(header.id16)
    let rec = this.inbound.get(idHex)
    if (!rec) {
      rec = {
        kind: header.kind,
        total: header.total,
        iv: header.iv12,
        from: fromHex,
        chunks: new Array(header.total),
        count: 0,
        timeout: window.setTimeout(() => this.inbound.delete(idHex), 30_000)
      }
      this.inbound.set(idHex, rec)
    }
    if (rec.total !== header.total || !eqU8(rec.iv, header.iv12)) return
    if (header.idx >= 0 && header.idx < rec.total && !rec.chunks[header.idx]) {
      rec.chunks[header.idx] = body
      rec.count++
    }
    if (rec.count === rec.total) {
      clearTimeout(rec.timeout)
      this.inbound.delete(idHex)
      try {
        const key = await this.aesKeyPromise
        const cipher = concatManyU8(rec.chunks as Uint8Array[])
        const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: rec.iv as BufferSource }, key, cipher as BufferSource)
        const plain = new Uint8Array(plainBuf)

        if (rec.kind === 0 || rec.kind === 1) {
          Y.applyUpdate(this.doc, plain)
        } else if (rec.kind === 2) {
          await this.handleSyncReq(plain)
        }
        this.sendAck(idHex, header.from8).catch((e) => this.log('ack send fail', e))
      } catch (e) {
        this.log('decrypt/apply failed', e)
      }
    }
  }

  private async sendAck(idHex: string, _to8: Uint8Array) {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const key = await this.aesKeyPromise
    const tsSec = Math.floor(Date.now() / 1000)
    const body = new TextEncoder().encode(JSON.stringify({ id: idHex, to: hex(this.clientId8) }))
    const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, body as BufferSource))
    const msgId16 = randBytes(16)
    const hdr = buildHeader({
      v: PROTO_V,
      kind: 3,
      flags: 0,
      id16: msgId16,
      idx: 0,
      total: 1,
      from8: this.clientId8,
      tsSec,
      iv12: iv
    })
    const frame = concatU8(hdr, cipher)
    this.publish(this.topicFrames, frame)
  }

  private async markAcked(idHex: string, fromPeerHex: string) {
    const db = await this.dbPromise
    const row = await idbGet<OutboxRow>(db, 'outbox', idHex)
    if (!row) return
    const before = row.pendingPeers.length
    row.pendingPeers = row.pendingPeers.filter((p) => p !== fromPeerHex)
    if (row.pendingPeers.length === 0) {
      await idbDelete(db, 'outbox', idHex)
      this.log('fully acked → removed', idHex)
    } else if (row.pendingPeers.length !== before) {
      await idbPut(db, 'outbox', row)
    }
  }
}

