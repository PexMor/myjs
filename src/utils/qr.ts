// QR code utilities for room sharing and data sharing

export interface ShareConfig {
  v: number
  broker: string
  room: string
  secret: string
}

export interface DataShare {
  v: number
  type: 'vcard' | 'ical'
  data: string // base64-encoded vCard or iCal text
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

/**
 * Encode data share (vCard or iCal) for QR/URL
 */
export function encodeDataShare(type: 'vcard' | 'ical', data: string): string {
  const share: DataShare = {
    v: 1,
    type,
    data: btoa(data) // base64 encode the data
  }
  const json = JSON.stringify(share)
  return btoa(json)
}

/**
 * Decode data share from base64
 */
export function decodeDataShare(base64: string): DataShare | null {
  try {
    const json = atob(base64)
    const share = JSON.parse(json) as DataShare
    if (share.v === 1 && share.type && share.data) {
      return share
    }
  } catch {}
  return null
}

/**
 * Generate shareable URL for data (vCard/iCal)
 */
export function generateDataShareUrl(type: 'vcard' | 'ical', data: string): string {
  const base64 = encodeDataShare(type, data)
  const url = new URL(window.location.href)
  url.hash = `/import?type=${type}&data=${base64}`
  return url.toString()
}

/**
 * Parse data share from URL hash
 */
export function parseUrlDataShare(): { type: 'vcard' | 'ical'; data: string } | null {
  const hash = window.location.hash
  const match = hash.match(/\/import\?type=(vcard|ical)&data=([^&]+)/)
  if (match) {
    const type = match[1] as 'vcard' | 'ical'
    const share = decodeDataShare(match[2])
    if (share && share.type === type) {
      try {
        const data = atob(share.data) // decode base64 to get original vCard/iCal text
        return { type, data }
      } catch {}
    }
  }
  return null
}

