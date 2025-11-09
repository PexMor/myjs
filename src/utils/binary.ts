// Binary frame header utilities for MQTT Y.js Provider

export type Kind = 0 | 1 | 2 | 3 | 4 // update, sync-resp, sync-req, ack, presence

const HDR_BYTES = 47

export interface FrameHeader {
  v: number
  kind: Kind
  flags: number
  id16: Uint8Array // 16 bytes
  idx: number
  total: number
  from8: Uint8Array // 8 bytes
  tsSec: number
  iv12: Uint8Array // 12 bytes
}

/**
 * Build a 47-byte binary header for MQTT frames
 */
export function buildHeader(params: {
  v: number
  kind: Kind
  flags: number
  id16: Uint8Array
  idx: number
  total: number
  from8: Uint8Array
  tsSec: number
  iv12: Uint8Array
}): Uint8Array {
  const buf = new ArrayBuffer(HDR_BYTES)
  const dv = new DataView(buf)
  const out = new Uint8Array(buf)

  dv.setUint8(0, params.v & 0xff)
  dv.setUint8(1, params.kind)
  dv.setUint8(2, params.flags & 0xff)
  out.set(params.id16, 3)
  dv.setUint16(19, params.idx, false) // big-endian
  dv.setUint16(21, params.total, false)
  out.set(params.from8, 23)
  dv.setUint32(31, params.tsSec >>> 0, false)
  out.set(params.iv12, 35)

  return out
}

/**
 * Parse a binary frame header and extract body
 */
export function parseHeader(buf: Uint8Array): {
  header: FrameHeader
  body: Uint8Array
} {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  
  const header: FrameHeader = {
    v: dv.getUint8(0),
    kind: dv.getUint8(1) as Kind,
    flags: dv.getUint8(2),
    id16: buf.subarray(3, 19),
    idx: dv.getUint16(19, false),
    total: dv.getUint16(21, false),
    from8: buf.subarray(23, 31),
    tsSec: dv.getUint32(31, false),
    iv12: buf.subarray(35, 47)
  }
  
  const body = buf.subarray(HDR_BYTES)
  
  return { header, body }
}

/**
 * Get the header size in bytes
 */
export function getHeaderSize(): number {
  return HDR_BYTES
}

