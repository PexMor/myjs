// Zustand store wrapping Y.js for reactive state management
import { create } from 'zustand'
import * as Y from 'yjs'
import { doc } from './yjs-doc'
import type { Note, ICalEvent, VCard, CollectionType } from '../types/collections'

interface DocStore {
  // Data
  notes: Note[]
  icalEvents: ICalEvent[]
  vcardContacts: VCard[]

  // Visibility
  visibleCollections: Record<CollectionType, boolean>
  toggleCollection: (type: CollectionType) => void

  // Note CRUD
  createNote: (title: string, content: string) => void
  updateNote: (id: string, changes: Partial<Note>) => void
  deleteNote: (id: string) => void

  // iCal CRUD
  createICalEvent: (data: Omit<ICalEvent, 'id' | 'uid' | 'created' | 'lastmod'>) => void
  updateICalEvent: (id: string, changes: Partial<ICalEvent>) => void
  deleteICalEvent: (id: string) => void

  // vCard CRUD
  createVCard: (data: Omit<VCard, 'id' | 'uid' | 'created' | 'rev'>) => void
  updateVCard: (id: string, changes: Partial<VCard>) => void
  deleteVCard: (id: string) => void

  // Internal
  _initObservers: () => void
}

// Get Y.Maps
const noteMap = doc.getMap('note')
const icalMap = doc.getMap('ical')
const vcardMap = doc.getMap('vcard')

// Helper to generate UUID
function uuid(): string {
  return crypto.randomUUID()
}

// Helper to get ISO timestamp
function now(): string {
  return new Date().toISOString()
}

// Helper to convert Y.Map to plain object
function ymapToObject(ymap: Y.Map<any>): any {
  const obj: any = {}
  ymap.forEach((value, key) => {
    if (value instanceof Y.Map) {
      obj[key] = ymapToObject(value)
    } else if (value instanceof Y.Array) {
      obj[key] = value.toArray().map((item) =>
        item instanceof Y.Map ? ymapToObject(item) : item
      )
    } else {
      obj[key] = value
    }
  })
  return obj
}

// Load initial data from Y.Maps
function loadNotes(): Note[] {
  const notes: Note[] = []
  noteMap.forEach((ymap) => {
    notes.push(ymapToObject(ymap as Y.Map<any>) as Note)
  })
  return notes.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime())
}

function loadICalEvents(): ICalEvent[] {
  const events: ICalEvent[] = []
  icalMap.forEach((ymap) => {
    events.push(ymapToObject(ymap as Y.Map<any>) as ICalEvent)
  })
  return events.sort((a, b) => new Date(a.dtstart).getTime() - new Date(b.dtstart).getTime())
}

function loadVCards(): VCard[] {
  const cards: VCard[] = []
  vcardMap.forEach((ymap) => {
    cards.push(ymapToObject(ymap as Y.Map<any>) as VCard)
  })
  return cards.sort((a, b) => a.fn.localeCompare(b.fn))
}

// Load visibility from localStorage
function loadVisibility(): Record<CollectionType, boolean> {
  try {
    const stored = localStorage.getItem('collectionVisibility')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch {}
  return { note: true, ical: true, vcard: true }
}

export const useDocStore = create<DocStore>((set, get) => ({
  notes: [],
  icalEvents: [],
  vcardContacts: [],
  visibleCollections: loadVisibility(),

  toggleCollection: (type) => {
    const newVisibility = {
      ...get().visibleCollections,
      [type]: !get().visibleCollections[type]
    }
    set({ visibleCollections: newVisibility })
    localStorage.setItem('collectionVisibility', JSON.stringify(newVisibility))
  },

  // Note CRUD
  createNote: (title, content) => {
    const id = uuid()
    const note = new Y.Map()
    note.set('id', id)
    note.set('title', title)
    note.set('content', content)
    note.set('created', now())
    note.set('modified', now())
    noteMap.set(id, note)
  },

  updateNote: (id, changes) => {
    const note = noteMap.get(id) as Y.Map<any> | undefined
    if (!note) {
      console.warn('Note not found:', id)
      return
    }
    if (changes.title !== undefined) note.set('title', changes.title)
    if (changes.content !== undefined) note.set('content', changes.content)
    note.set('modified', now())
  },

  deleteNote: (id) => {
    noteMap.delete(id)
  },

  // iCal CRUD
  createICalEvent: (data) => {
    const id = uuid()
    const event = new Y.Map()
    event.set('id', id)
    event.set('uid', `${id}@myjs.app`)
    event.set('summary', data.summary)
    event.set('dtstart', data.dtstart)
    event.set('dtend', data.dtend)
    event.set('description', data.description || '')
    event.set('location', data.location || '')
    event.set('created', now())
    event.set('lastmod', now())
    icalMap.set(id, event)
  },

  updateICalEvent: (id, changes) => {
    const event = icalMap.get(id) as Y.Map<any> | undefined
    if (!event) {
      console.warn('Event not found:', id)
      return
    }
    if (changes.summary !== undefined) event.set('summary', changes.summary)
    if (changes.dtstart !== undefined) event.set('dtstart', changes.dtstart)
    if (changes.dtend !== undefined) event.set('dtend', changes.dtend)
    if (changes.description !== undefined) event.set('description', changes.description)
    if (changes.location !== undefined) event.set('location', changes.location)
    event.set('lastmod', now())
  },

  deleteICalEvent: (id) => {
    icalMap.delete(id)
  },

  // vCard CRUD
  createVCard: (data) => {
    const id = uuid()
    const card = new Y.Map()
    card.set('id', id)
    card.set('uid', `urn:uuid:${id}`)
    card.set('fn', data.fn)

    // Name components
    const n = new Y.Map()
    n.set('family', data.n.family || '')
    n.set('given', data.n.given || '')
    n.set('middle', data.n.middle || '')
    n.set('prefix', data.n.prefix || '')
    n.set('suffix', data.n.suffix || '')
    card.set('n', n)

    // Multi-value fields
    const emailArray = new Y.Array()
    data.email.forEach((e) => emailArray.push([e]))
    card.set('email', emailArray)

    const telArray = new Y.Array()
    data.tel.forEach((t) => telArray.push([t]))
    card.set('tel', telArray)

    const adrArray = new Y.Array()
    data.adr.forEach((a) => {
      const adrMap = new Y.Map()
      adrMap.set('street', a.street || '')
      adrMap.set('city', a.city || '')
      adrMap.set('region', a.region || '')
      adrMap.set('postal', a.postal || '')
      adrMap.set('country', a.country || '')
      adrArray.push([adrMap])
    })
    card.set('adr', adrArray)

    card.set('org', data.org || '')
    card.set('title', data.title || '')
    card.set('photo', data.photo || '')
    card.set('created', now())
    card.set('rev', now())
    vcardMap.set(id, card)
  },

  updateVCard: (id, changes) => {
    const card = vcardMap.get(id) as Y.Map<any> | undefined
    if (!card) {
      console.warn('Contact not found:', id)
      return
    }
    if (changes.fn !== undefined) card.set('fn', changes.fn)
    if (changes.org !== undefined) card.set('org', changes.org)
    if (changes.title !== undefined) card.set('title', changes.title)
    if (changes.photo !== undefined) card.set('photo', changes.photo)
    if (changes.n) {
      const n = card.get('n') as Y.Map<any>
      if (changes.n.family !== undefined) n.set('family', changes.n.family)
      if (changes.n.given !== undefined) n.set('given', changes.n.given)
      if (changes.n.middle !== undefined) n.set('middle', changes.n.middle)
      if (changes.n.prefix !== undefined) n.set('prefix', changes.n.prefix)
      if (changes.n.suffix !== undefined) n.set('suffix', changes.n.suffix)
    }
    card.set('rev', now())
  },

  deleteVCard: (id) => {
    vcardMap.delete(id)
  },

  // Initialize observers
  _initObservers: () => {
    noteMap.observeDeep(() => {
      set({ notes: loadNotes() })
    })
    icalMap.observeDeep(() => {
      set({ icalEvents: loadICalEvents() })
    })
    vcardMap.observeDeep(() => {
      set({ vcardContacts: loadVCards() })
    })
    // Initial load
    set({
      notes: loadNotes(),
      icalEvents: loadICalEvents(),
      vcardContacts: loadVCards()
    })
  }
}))

// Initialize observers on module load
useDocStore.getState()._initObservers()

