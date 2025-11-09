// Type definitions for collections

export interface Note {
  id: string
  title: string
  content: string // Markdown
  created: string // ISO 8601
  modified: string // ISO 8601
}

export interface ICalEvent {
  id: string
  uid: string // iCal UID
  summary: string
  dtstart: string // ISO 8601
  dtend: string // ISO 8601
  description: string
  location: string
  created: string // ISO 8601
  lastmod: string // ISO 8601
}

export interface VCardName {
  family: string
  given: string
  middle: string
  prefix: string
  suffix: string
}

export interface VCardAddress {
  street: string
  city: string
  region: string
  postal: string
  country: string
}

export interface VCard {
  id: string
  uid: string // vCard UID
  fn: string // Formatted name
  n: VCardName
  email: string[]
  tel: string[]
  adr: VCardAddress[]
  org: string
  title: string
  photo: string
  created: string // ISO 8601
  rev: string // ISO 8601
}

export type CollectionType = 'note' | 'ical' | 'vcard'

