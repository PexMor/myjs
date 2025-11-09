// QR code utilities for room sharing

export interface ShareConfig {
  v: number
  broker: string
  room: string
  secret: string
}

/**
 * Encode config as base64 URL for sharing
 */
export function encodeConfig(config: ShareConfig): string {
  const json = JSON.stringify(config)
  const base64 = btoa(json)
  return base64
}

/**
 * Decode config from base64 URL
 */
export function decodeConfig(base64: string): ShareConfig | null {
  try {
    const json = atob(base64)
    const config = JSON.parse(json) as ShareConfig
    if (config.v === 1 && config.broker && config.room && config.secret) {
      return config
    }
  } catch {}
  return null
}

/**
 * Generate shareable URL
 */
export function generateShareUrl(config: ShareConfig): string {
  const base64 = encodeConfig(config)
  const url = new URL(window.location.href)
  url.hash = `/join?config=${base64}`
  return url.toString()
}

/**
 * Parse config from URL hash
 */
export function parseUrlConfig(): ShareConfig | null {
  const hash = window.location.hash
  const match = hash.match(/\/join\?config=([^&]+)/)
  if (match) {
    return decodeConfig(match[1])
  }
  return null
}

