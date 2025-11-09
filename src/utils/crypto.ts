// Crypto utilities for AES-GCM encryption and HKDF key derivation

/**
 * Derive an AES-GCM key from a shared secret using HKDF-SHA256
 */
export async function deriveAesKey(
  secret: Uint8Array,
  salt: Uint8Array,
  info: Uint8Array
): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey('raw', secret as BufferSource, 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: salt as BufferSource, info: info as BufferSource },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

/**
 * Decode a shared secret from base32 or base58
 */
export function decodeSharedSecret(s: string, explicit?: 'base32' | 'base58'): Uint8Array {
  const enc = explicit ?? detectEncoding(s)
  return enc === 'base58' ? base58decode(s) : base32decode(s)
}

/**
 * Detect if a string is base32 or base58
 */
function detectEncoding(s: string): 'base32' | 'base58' {
  // base58 has no 0OIl; base32 uses A-Z2-7 and often '=' padding
  const b58re = /^[1-9A-HJ-NP-Za-km-z]+$/
  const b32re = /^[A-Z2-7=]+$/i
  if (b58re.test(s)) return 'base58'
  if (b32re.test(s)) return 'base32'
  return 'base58' // fallback
}

/**
 * Decode RFC 4648 base32 (no whitespace, optional '=' padding)
 */
function base32decode(input: string): Uint8Array {
  const s = input.toUpperCase().replace(/=+$/, '')
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0, value = 0, index = 0
  const out: number[] = []
  
  for (let i = 0; i < s.length; i++) {
    const v = alphabet.indexOf(s[i])
    if (v === -1) throw new Error('Invalid base32')
    value = (value << 5) | v
    bits += 5
    if (bits >= 8) {
      bits -= 8
      out[index++] = (value >>> bits) & 0xff
    }
  }
  return new Uint8Array(out)
}

/**
 * Encode a Uint8Array to base32 (RFC 4648)
 */
export function base32encode(input: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0, value = 0, output = ''
  
  for (let i = 0; i < input.length; i++) {
    value = (value << 8) | input[i]
    bits += 8
    
    while (bits >= 5) {
      bits -= 5
      output += alphabet[(value >>> bits) & 0x1f]
    }
  }
  
  if (bits > 0) {
    output += alphabet[(value << (5 - bits)) & 0x1f]
  }
  
  // Add padding
  while (output.length % 8 !== 0) {
    output += '='
  }
  
  return output
}

/**
 * Decode Bitcoin base58
 */
function base58decode(s: string): Uint8Array {
  const ALPH = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
  const BASE = 58
  const bytes: number[] = [0]
  
  for (let i = 0; i < s.length; i++) {
    const val = ALPH.indexOf(s[i])
    if (val < 0) throw new Error('Invalid base58')
    let carry = val
    for (let j = 0; j < bytes.length; j++) {
      const x = bytes[j] * BASE + carry
      bytes[j] = x & 0xff
      carry = x >>> 8
    }
    while (carry > 0) {
      bytes.push(carry & 0xff)
      carry >>>= 8
    }
  }
  
  // Handle leading '1's (zeros)
  let leading = 0
  while (leading < s.length && s[leading] === '1') leading++
  
  const out = new Uint8Array(leading + bytes.length)
  for (let i = 0; i < bytes.length; i++) {
    out[out.length - 1 - i] = bytes[i]
  }
  return out
}

/**
 * Generate random bytes using Web Crypto API
 */
export function randBytes(n: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(n))
}

/**
 * Convert Uint8Array to hex string
 */
export function hex(u8: Uint8Array): string {
  return Array.from(u8).map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Convert hex string to Uint8Array
 */
export function hexToBytes(h: string): Uint8Array {
  const out = new Uint8Array(h.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(h.substr(i * 2, 2), 16)
  }
  return out
}

/**
 * Check if two Uint8Arrays are equal
 */
export function eqU8(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

/**
 * Concatenate two Uint8Arrays
 */
export function concatU8(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(a.length + b.length)
  out.set(a, 0)
  out.set(b, a.length)
  return out
}

/**
 * Concatenate multiple Uint8Arrays
 */
export function concatManyU8(parts: Uint8Array[]): Uint8Array {
  let len = 0
  for (const p of parts) len += p.length
  const out = new Uint8Array(len)
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}

