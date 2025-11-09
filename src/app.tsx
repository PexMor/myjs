import { useState, useEffect } from 'preact/hooks'
import { doc } from './stores/yjs-doc'
import { useDocStore } from './stores/use-doc-store'
import { useConfigStore } from './stores/use-config-store'
import { MqttYjsProvider } from './providers/mqtt-yjs-provider'
import { ConfigModal } from './components/layout/config-modal'
import { SecurityBanner } from './components/layout/security-banner'
import { QrModal } from './components/layout/qr-modal'
import { parseUrlConfig, parseUrlDataShare } from './utils/qr'
import { serializeVCard, generateVCardFilename } from './utils/vcard-format'
import { serializeICalEvent, generateICalFilename } from './utils/ical-format'
import { marked } from 'marked'

type View = 'notes' | 'events' | 'contacts'

export function App() {
  const { config, connected, setConnected, setPeerCount } = useConfigStore()
  const {
    notes,
    icalEvents,
    vcardContacts,
    visibleCollections,
    toggleCollection,
    createNote,
    updateNote,
    deleteNote,
    createICalEvent,
    updateICalEvent,
    deleteICalEvent,
    createVCard,
    updateVCard,
    deleteVCard
  } = useDocStore()

  const [provider, setProvider] = useState<MqttYjsProvider | null>(null)
  const [showConfig, setShowConfig] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const [qrMode, setQrMode] = useState<'room' | 'vcard' | 'ical'>('room')
  const [qrData, setQrData] = useState<string>('')
  const [qrTitle, setQrTitle] = useState<string>('')
  const [view, setView] = useState<View>('notes')

  // Note editor state
  const [editingNote, setEditingNote] = useState<string | null>(null)
  const [noteTitle, setNoteTitle] = useState('')
  const [noteContent, setNoteContent] = useState('')
  
  // Event editor state
  const [editingEvent, setEditingEvent] = useState<string | null>(null)
  const [eventForm, setEventForm] = useState({
    summary: '',
    dtstart: '',
    dtend: '',
    location: '',
    description: ''
  })

  // Contact editor state
  const [editingContact, setEditingContact] = useState<string | null>(null)
  const [contactForm, setContactForm] = useState({
    fn: '',
    email: [''],
    tel: [''],
    org: '',
    title: ''
  })

  const [searchQuery, setSearchQuery] = useState('')

  // Check for shared config or data in URL
  useEffect(() => {
    const urlConfig = parseUrlConfig()
    if (urlConfig) {
      useConfigStore.getState().setConfig({
        broker: urlConfig.broker,
        room: urlConfig.room,
        secret: urlConfig.secret
      })
      window.location.hash = ''
      return
    }

    // Check for shared vCard/iCal data
    const dataShare = parseUrlDataShare()
    if (dataShare) {
      window.location.hash = ''
      
      if (dataShare.type === 'vcard') {
        // Show confirmation and parse vCard
        const shouldImport = confirm(
          'A contact was shared with you. Would you like to import it?\n\n' +
          dataShare.data.substring(0, 200) + '...'
        )
        if (shouldImport) {
          // Simple vCard parsing for import
          // In a full implementation, you'd parse the vCard properly
          // For now, we'll just alert that the feature is ready
          alert('vCard import feature ready! Full parsing to be implemented.')
          // TODO: Parse vCard and call createVCard()
        }
      } else if (dataShare.type === 'ical') {
        // Show confirmation and parse iCal
        const shouldImport = confirm(
          'An event was shared with you. Would you like to import it?\n\n' +
          dataShare.data.substring(0, 200) + '...'
        )
        if (shouldImport) {
          // Simple iCal parsing for import
          // In a full implementation, you'd parse the iCal properly
          alert('iCal import feature ready! Full parsing to be implemented.')
          // TODO: Parse iCal and call createICalEvent()
        }
      }
    }
  }, [])

  // Initialize provider
  useEffect(() => {
    if (provider) {
      provider.destroy()
    }

    const newProvider = new MqttYjsProvider(doc, {
      url: config.broker,
      docId: config.room,
      sharedSecret: config.secret,
      log: (...args) => console.log('[MQTT]', ...args)
    })

    setProvider(newProvider)

    const interval = setInterval(() => {
      setConnected(newProvider.connected)
      setPeerCount(newProvider.getPeerCount())
    }, 1000)

    return () => {
      clearInterval(interval)
      newProvider.destroy()
    }
  }, [config])

  // Note handlers
  const handleCreateNote = () => {
    createNote(noteTitle || 'Untitled', noteContent)
    setNoteTitle('')
    setNoteContent('')
    setEditingNote(null)
  }

  const handleEditNote = (id: string) => {
    const note = notes.find((n) => n.id === id)
    if (note) {
      setEditingNote(id)
      setNoteTitle(note.title)
      setNoteContent(note.content)
    }
  }

  const handleSaveNote = () => {
    if (editingNote) {
      updateNote(editingNote, { title: noteTitle, content: noteContent })
    }
    setEditingNote(null)
    setNoteTitle('')
    setNoteContent('')
  }

  const handleDeleteNote = (id: string) => {
    if (confirm('Delete this note?')) {
      deleteNote(id)
    }
  }

  // Event handlers
  const handleCreateEvent = () => {
    createICalEvent(eventForm as any)
    setEventForm({ summary: '', dtstart: '', dtend: '', location: '', description: '' })
    setEditingEvent(null)
  }

  const handleEditEvent = (id: string) => {
    const event = icalEvents.find((e) => e.id === id)
    if (event) {
      setEditingEvent(id)
      setEventForm({
        summary: event.summary,
        dtstart: event.dtstart,
        dtend: event.dtend,
        location: event.location,
        description: event.description
      })
    }
  }

  const handleSaveEvent = () => {
    if (editingEvent) {
      updateICalEvent(editingEvent, eventForm)
    }
    setEditingEvent(null)
    setEventForm({ summary: '', dtstart: '', dtend: '', location: '', description: '' })
  }

  const handleDeleteEvent = (id: string) => {
    if (confirm('Delete this event?')) {
      deleteICalEvent(id)
    }
  }

  // Contact handlers
  const handleCreateContact = () => {
    createVCard({
      fn: contactForm.fn,
      n: { family: '', given: '', middle: '', prefix: '', suffix: '' },
      email: contactForm.email.filter((e) => e),
      tel: contactForm.tel.filter((t) => t),
      adr: [],
      org: contactForm.org,
      title: contactForm.title,
      photo: ''
    })
    setContactForm({ fn: '', email: [''], tel: [''], org: '', title: '' })
    setEditingContact(null)
  }

  const handleEditContact = (id: string) => {
    const contact = vcardContacts.find((c) => c.id === id)
    if (contact) {
      setEditingContact(id)
      setContactForm({
        fn: contact.fn,
        email: contact.email.length > 0 ? contact.email : [''],
        tel: contact.tel.length > 0 ? contact.tel : [''],
        org: contact.org,
        title: contact.title
      })
    }
  }

  const handleSaveContact = () => {
    if (editingContact) {
      updateVCard(editingContact, {
        fn: contactForm.fn,
        email: contactForm.email.filter((e) => e),
        tel: contactForm.tel.filter((t) => t),
        org: contactForm.org,
        title: contactForm.title
      })
    }
    setEditingContact(null)
    setContactForm({ fn: '', email: [''], tel: [''], org: '', title: '' })
  }

  const handleDeleteContact = (id: string) => {
    if (confirm('Delete this contact?')) {
      deleteVCard(id)
    }
  }

  const handleDownloadVCard = (id: string) => {
    const contact = vcardContacts.find((c) => c.id === id)
    if (!contact) return

    const vcardText = serializeVCard(contact)
    const blob = new Blob([vcardText], { type: 'text/vcard' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = generateVCardFilename(contact)
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadICalEvent = (id: string) => {
    const event = icalEvents.find((e) => e.id === id)
    if (!event) return

    const icalText = serializeICalEvent(event)
    const blob = new Blob([icalText], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = generateICalFilename(event)
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleShareVCard = (id: string) => {
    const contact = vcardContacts.find((c) => c.id === id)
    if (!contact) return

    const vcardText = serializeVCard(contact)
    setQrMode('vcard')
    setQrData(vcardText)
    setQrTitle(contact.fn)
    setShowQr(true)
  }

  const handleShareICalEvent = (id: string) => {
    const event = icalEvents.find((e) => e.id === id)
    if (!event) return

    const icalText = serializeICalEvent(event)
    setQrMode('ical')
    setQrData(icalText)
    setQrTitle(event.summary)
    setShowQr(true)
  }

  const handleShareRoom = () => {
    setQrMode('room')
    setQrData('')
    setQrTitle('')
    setShowQr(true)
  }

  // Filter contacts by search
  const filteredContacts = vcardContacts.filter(
    (c) =>
      c.fn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.some((e) => e.toLowerCase().includes(searchQuery.toLowerCase())) ||
      c.tel.some((t) => t.includes(searchQuery))
  )

  // Export/Import
  const handleExport = () => {
    const data = {
      version: 1,
      exported: new Date().toISOString(),
      note: notes,
      ical: icalEvents,
      vcard: vcardContacts
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `myjs-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const data = JSON.parse(text)
      
      const mode = confirm('Click OK to APPEND data, Cancel to OVERWRITE')
      
      if (!mode) {
        // Overwrite: clear all
        notes.forEach((n) => deleteNote(n.id))
        icalEvents.forEach((e) => deleteICalEvent(e.id))
        vcardContacts.forEach((c) => deleteVCard(c.id))
      }

      // Import
      data.note?.forEach((n: any) => {
        createNote(n.title, n.content)
      })
      data.ical?.forEach((e: any) => {
        createICalEvent(e)
      })
      data.vcard?.forEach((c: any) => {
        createVCard(c)
      })

      alert(`Imported ${data.note?.length || 0} notes, ${data.ical?.length || 0} events, ${data.vcard?.length || 0} contacts`)
    } catch (err) {
      alert('Import failed: ' + err)
    }
  }

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
        <div className="container-fluid">
          <span className="navbar-brand">📝 Collaborative PIM</span>
          
          <div className="d-flex align-items-center">
            <span className="me-3">
              {connected ? (
                <span className="connection-indicator">
                  <span className="status-dot connected"></span>
                  Connected {provider && provider.getPeerCount() > 0 && `• ${provider.getPeerCount()} peers`}
                </span>
              ) : (
                <span className="connection-indicator">
                  <span className="status-dot connecting"></span>
                  Connecting...
                </span>
              )}
            </span>
            
            <div className="dropdown">
              <button
                className="btn btn-outline-secondary dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
              >
                <i className="bi bi-gear"></i>
              </button>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <a className="dropdown-item" href="#" onClick={() => setShowConfig(true)}>
                    <i className="bi bi-sliders me-2"></i>Room Configuration
                  </a>
                </li>
                <li>
                  <a className="dropdown-item" href="#" onClick={handleShareRoom}>
                    <i className="bi bi-qr-code me-2"></i>Share Room
                  </a>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <h6 className="dropdown-header">Collections</h6>
                </li>
                <li>
                  <a className="dropdown-item" href="#" onClick={() => toggleCollection('note')}>
                    <input
                      type="checkbox"
                      checked={visibleCollections.note}
                      className="form-check-input me-2"
                    />
                    Notes
                  </a>
                </li>
                <li>
                  <a className="dropdown-item" href="#" onClick={() => toggleCollection('ical')}>
                    <input
                      type="checkbox"
                      checked={visibleCollections.ical}
                      className="form-check-input me-2"
                    />
                    Events
                  </a>
                </li>
                <li>
                  <a className="dropdown-item" href="#" onClick={() => toggleCollection('vcard')}>
                    <input
                      type="checkbox"
                      checked={visibleCollections.vcard}
                      className="form-check-input me-2"
                    />
                    Contacts
                  </a>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <a className="dropdown-item" href="#" onClick={handleExport}>
                    <i className="bi bi-download me-2"></i>Export Data
                  </a>
                </li>
                <li>
                  <label className="dropdown-item" style={{ cursor: 'pointer' }}>
                    <i className="bi bi-upload me-2"></i>Import Data
                    <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
                  </label>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <SecurityBanner onChangeKey={() => setShowConfig(true)} />

      <div className="container-fluid mt-4">
        <ul className="nav nav-tabs mb-3">
          {visibleCollections.note && (
            <li className="nav-item">
              <button
                className={`nav-link ${view === 'notes' ? 'active' : ''}`}
                onClick={() => setView('notes')}
              >
                <i className="bi bi-journal-text me-1"></i>Notes ({notes.length})
              </button>
            </li>
          )}
          {visibleCollections.ical && (
            <li className="nav-item">
              <button
                className={`nav-link ${view === 'events' ? 'active' : ''}`}
                onClick={() => setView('events')}
              >
                <i className="bi bi-calendar-event me-1"></i>Events ({icalEvents.length})
              </button>
            </li>
          )}
          {visibleCollections.vcard && (
            <li className="nav-item">
              <button
                className={`nav-link ${view === 'contacts' ? 'active' : ''}`}
                onClick={() => setView('contacts')}
              >
                <i className="bi bi-person-vcard me-1"></i>Contacts ({filteredContacts.length})
              </button>
            </li>
          )}
        </ul>

        {view === 'notes' && visibleCollections.note && (
          <div>
            <div className="mb-3">
              <button
                className="btn btn-primary"
                onClick={() => setEditingNote('new')}
              >
                <i className="bi bi-plus"></i> Create Note
              </button>
            </div>

            {(editingNote === 'new' || editingNote) && (
              <div className="card mb-3">
                <div className="card-body">
                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Title"
                    value={noteTitle}
                    onInput={(e) => setNoteTitle((e.target as HTMLInputElement).value)}
                  />
                  <div className="row">
                    <div className="col-md-6">
                      <textarea
                        className="form-control"
                        rows={15}
                        placeholder="Markdown content..."
                        value={noteContent}
                        onInput={(e) => setNoteContent((e.target as HTMLTextAreaElement).value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <div
                        className="markdown-preview"
                        dangerouslySetInnerHTML={{ __html: marked(noteContent) as string }}
                      />
                    </div>
                  </div>
                  <div className="mt-2">
                    <button
                      className="btn btn-success me-2"
                      onClick={editingNote === 'new' ? handleCreateNote : handleSaveNote}
                    >
                      <i className="bi bi-check"></i> Save
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingNote(null)
                        setNoteTitle('')
                        setNoteContent('')
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {notes.length === 0 ? (
              <div className="alert alert-info">No notes yet. Create your first note!</div>
            ) : (
              <div className="row">
                {notes.map((note) => (
                  <div key={note.id} className="col-md-4 mb-3">
                    <div className="card">
                      <div className="card-body">
                        <h5 className="card-title">{note.title}</h5>
                        <p className="card-text small text-muted">
                          {new Date(note.created).toLocaleString()}
                        </p>
                        <div className="card-text" style={{ maxHeight: '100px', overflow: 'hidden' }}>
                          {note.content.substring(0, 100)}...
                        </div>
                        <div className="mt-2">
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => handleEditNote(note.id)}
                          >
                            <i className="bi bi-pencil"></i> Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteNote(note.id)}
                          >
                            <i className="bi bi-trash"></i> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'events' && visibleCollections.ical && (
          <div>
            <div className="mb-3">
              <button
                className="btn btn-primary"
                onClick={() => setEditingEvent('new')}
              >
                <i className="bi bi-plus"></i> Create Event
              </button>
            </div>

            {(editingEvent === 'new' || editingEvent) && (
              <div className="card mb-3">
                <div className="card-body">
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Summary"
                      value={eventForm.summary}
                      onInput={(e) =>
                        setEventForm({ ...eventForm, summary: (e.target as HTMLInputElement).value })
                      }
                    />
                  </div>
                  <div className="row mb-2">
                    <div className="col-md-6">
                      <label className="form-label small">Start</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        value={eventForm.dtstart.slice(0, 16)}
                        onInput={(e) =>
                          setEventForm({
                            ...eventForm,
                            dtstart: (e.target as HTMLInputElement).value + ':00Z'
                          })
                        }
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small">End</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        value={eventForm.dtend.slice(0, 16)}
                        onInput={(e) =>
                          setEventForm({ ...eventForm, dtend: (e.target as HTMLInputElement).value + ':00Z' })
                        }
                      />
                    </div>
                  </div>
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Location"
                      value={eventForm.location}
                      onInput={(e) =>
                        setEventForm({ ...eventForm, location: (e.target as HTMLInputElement).value })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="Description"
                      value={eventForm.description}
                      onInput={(e) =>
                        setEventForm({ ...eventForm, description: (e.target as HTMLTextAreaElement).value })
                      }
                    />
                  </div>
                  <button
                    className="btn btn-success me-2"
                    onClick={editingEvent === 'new' ? handleCreateEvent : handleSaveEvent}
                  >
                    <i className="bi bi-check"></i> Save
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingEvent(null)
                      setEventForm({
                        summary: '',
                        dtstart: '',
                        dtend: '',
                        location: '',
                        description: ''
                      })
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {icalEvents.length === 0 ? (
              <div className="alert alert-info">No events yet. Create your first event!</div>
            ) : (
              <div className="list-group">
                {icalEvents.map((event) => (
                  <div key={event.id} className="list-group-item">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h5 className="mb-1">{event.summary}</h5>
                        <p className="mb-1">
                          <i className="bi bi-calendar me-2"></i>
                          {new Date(event.dtstart).toLocaleString()} -{' '}
                          {new Date(event.dtend).toLocaleString()}
                        </p>
                        {event.location && (
                          <p className="mb-1">
                            <i className="bi bi-geo-alt me-2"></i>
                            {event.location}
                          </p>
                        )}
                        {event.description && <p className="mb-0 small">{event.description}</p>}
                      </div>
                      <div>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleEditEvent(event.id)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => handleDownloadICalEvent(event.id)}
                          title="Download as .ics file"
                        >
                          <i className="bi bi-download"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-info me-2"
                          onClick={() => handleShareICalEvent(event.id)}
                          title="Share via QR code"
                        >
                          <i className="bi bi-qr-code"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteEvent(event.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'contacts' && visibleCollections.vcard && (
          <div>
            <div className="mb-3 row">
              <div className="col-md-6">
                <button
                  className="btn btn-primary"
                  onClick={() => setEditingContact('new')}
                >
                  <i className="bi bi-plus"></i> Create Contact
                </button>
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search contacts..."
                  value={searchQuery}
                  onInput={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
                />
              </div>
            </div>

            {(editingContact === 'new' || editingContact) && (
              <div className="card mb-3">
                <div className="card-body">
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Full Name"
                      value={contactForm.fn}
                      onInput={(e) =>
                        setContactForm({ ...contactForm, fn: (e.target as HTMLInputElement).value })
                      }
                    />
                  </div>
                  {contactForm.email.map((email, idx) => (
                    <div className="mb-2" key={idx}>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Email"
                        value={email}
                        onInput={(e) => {
                          const newEmails = [...contactForm.email]
                          newEmails[idx] = (e.target as HTMLInputElement).value
                          setContactForm({ ...contactForm, email: newEmails })
                        }}
                      />
                    </div>
                  ))}
                  <button
                    className="btn btn-sm btn-outline-secondary mb-2"
                    onClick={() => setContactForm({ ...contactForm, email: [...contactForm.email, ''] })}
                  >
                    + Add Email
                  </button>
                  {contactForm.tel.map((tel, idx) => (
                    <div className="mb-2" key={idx}>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="Phone"
                        value={tel}
                        onInput={(e) => {
                          const newTels = [...contactForm.tel]
                          newTels[idx] = (e.target as HTMLInputElement).value
                          setContactForm({ ...contactForm, tel: newTels })
                        }}
                      />
                    </div>
                  ))}
                  <button
                    className="btn btn-sm btn-outline-secondary mb-2"
                    onClick={() => setContactForm({ ...contactForm, tel: [...contactForm.tel, ''] })}
                  >
                    + Add Phone
                  </button>
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Organization"
                      value={contactForm.org}
                      onInput={(e) =>
                        setContactForm({ ...contactForm, org: (e.target as HTMLInputElement).value })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Title"
                      value={contactForm.title}
                      onInput={(e) =>
                        setContactForm({ ...contactForm, title: (e.target as HTMLInputElement).value })
                      }
                    />
                  </div>
                  <button
                    className="btn btn-success me-2"
                    onClick={editingContact === 'new' ? handleCreateContact : handleSaveContact}
                  >
                    <i className="bi bi-check"></i> Save
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingContact(null)
                      setContactForm({ fn: '', email: [''], tel: [''], org: '', title: '' })
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {filteredContacts.length === 0 ? (
              <div className="alert alert-info">No contacts yet. Create your first contact!</div>
            ) : (
              <div className="list-group">
                {filteredContacts.map((contact) => (
                  <div key={contact.id} className="list-group-item">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h5 className="mb-1">{contact.fn}</h5>
                        {contact.org && <p className="mb-1 small">{contact.org}</p>}
                        {contact.title && <p className="mb-1 small">{contact.title}</p>}
                        {contact.email.length > 0 && (
                          <p className="mb-0 small">
                            <i className="bi bi-envelope me-2"></i>
                            {contact.email.join(', ')}
                          </p>
                        )}
                        {contact.tel.length > 0 && (
                          <p className="mb-0 small">
                            <i className="bi bi-telephone me-2"></i>
                            {contact.tel.join(', ')}
                          </p>
                        )}
                      </div>
                      <div>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleEditContact(contact.id)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => handleDownloadVCard(contact.id)}
                          title="Download as .vcf file"
                        >
                          <i className="bi bi-download"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-info me-2"
                          onClick={() => handleShareVCard(contact.id)}
                          title="Share via QR code"
                        >
                          <i className="bi bi-qr-code"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteContact(contact.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showConfig && (
        <ConfigModal
          onClose={() => setShowConfig(false)}
          onApply={() => {
            setShowConfig(false)
            // Provider will reinitialize via useEffect
          }}
        />
      )}

      {showQr && (
        <QrModal
          onClose={() => setShowQr(false)}
          mode={qrMode}
          data={qrData}
          title={qrTitle}
        />
      )}
    </>
  )
}
