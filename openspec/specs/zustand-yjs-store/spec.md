# zustand-yjs-store Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Y.js Abstraction Layer

The store SHALL wrap Y.js operations and expose reactive state to Preact components.

#### Scenario: Store initialization

- **WHEN** the application initializes the Zustand store
- **THEN** the store SHALL retrieve the singleton Y.Doc instance and initialize Y.Maps for 'note', 'ical', and 'vcard' collections

#### Scenario: Deep observation

- **WHEN** the store is initialized
- **THEN** it SHALL call `deepObserve()` on each Y.Map to detect all nested changes and trigger Zustand state updates

#### Scenario: State synchronization

- **WHEN** Y.js triggers a deepObserve callback
- **THEN** the store SHALL convert the Y.Map contents to plain JavaScript arrays/objects and update Zustand state

### Requirement: Note CRUD Operations

The store SHALL provide create, read, update, and delete operations for notes.

#### Scenario: Create note

- **WHEN** `createNote(title, content)` is called
- **THEN** the store SHALL generate a UUID, create a Y.Map with id/title/content/created/modified fields, and set it in `doc.getMap('note')`

#### Scenario: Update note

- **WHEN** `updateNote(id, changes)` is called
- **THEN** the store SHALL find the note Y.Map by id, update specified fields, and update the `modified` timestamp

#### Scenario: Delete note

- **WHEN** `deleteNote(id)` is called
- **THEN** the store SHALL remove the note Y.Map from `doc.getMap('note')`

#### Scenario: Read notes

- **WHEN** a component accesses `useDocStore().notes`
- **THEN** the store SHALL return an array of plain note objects derived from Y.Map contents

### Requirement: iCal Event CRUD Operations

The store SHALL provide create, read, update, and delete operations for calendar events.

#### Scenario: Create event

- **WHEN** `createICalEvent(eventData)` is called
- **THEN** the store SHALL generate UUID and iCal UID, create Y.Map with event fields (summary, dtstart, dtend, location, description, created, lastmod), and set it in `doc.getMap('ical')`

#### Scenario: Update event

- **WHEN** `updateICalEvent(id, changes)` is called
- **THEN** the store SHALL find the event Y.Map by id, update specified fields, and update the `lastmod` timestamp

#### Scenario: Delete event

- **WHEN** `deleteICalEvent(id)` is called
- **THEN** the store SHALL remove the event Y.Map from `doc.getMap('ical')`

#### Scenario: Read events

- **WHEN** a component accesses `useDocStore().icalEvents`
- **THEN** the store SHALL return an array of plain event objects sorted by dtstart

### Requirement: vCard Contact CRUD Operations

The store SHALL provide create, read, update, and delete operations for contacts.

#### Scenario: Create contact

- **WHEN** `createVCard(contactData)` is called
- **THEN** the store SHALL generate UUID and vCard UID, create Y.Map with contact fields (fn, n, email, tel, adr, org, title, created, rev), handling nested Y.Map for name components and Y.Array for multi-value fields

#### Scenario: Update contact

- **WHEN** `updateVCard(id, changes)` is called
- **THEN** the store SHALL find the contact Y.Map by id, update specified fields including nested structures, and update the `rev` timestamp

#### Scenario: Delete contact

- **WHEN** `deleteVCard(id)` is called
- **THEN** the store SHALL remove the contact Y.Map from `doc.getMap('vcard')`

#### Scenario: Read contacts

- **WHEN** a component accesses `useDocStore().vcardContacts`
- **THEN** the store SHALL return an array of plain contact objects with nested structures converted to plain JS

### Requirement: Collection Visibility Management

The store SHALL manage which collections are visible in the UI.

#### Scenario: Default visibility

- **WHEN** the store initializes for the first time
- **THEN** all collections (note, ical, vcard) SHALL be visible by default

#### Scenario: Toggle collection visibility

- **WHEN** `toggleCollection(type)` is called
- **THEN** the store SHALL flip the visibility boolean for that collection type and persist to localStorage

#### Scenario: Visibility persistence

- **WHEN** the store initializes
- **THEN** it SHALL load collection visibility preferences from localStorage key 'collectionVisibility'

#### Scenario: Filtered collections

- **WHEN** a component accesses visibility-filtered state (e.g., `visibleNotes`)
- **THEN** the store SHALL return only items from visible collections

### Requirement: UUID Generation

The store SHALL generate unique identifiers for all created items.

#### Scenario: UUID format

- **WHEN** the store creates a new note, event, or contact
- **THEN** it SHALL generate a UUID v4 using Web Crypto API or a compatible library

### Requirement: Timestamp Management

The store SHALL automatically manage creation and modification timestamps.

#### Scenario: Creation timestamp

- **WHEN** the store creates a new item
- **THEN** it SHALL set `created` field to current ISO 8601 timestamp

#### Scenario: Modification timestamp

- **WHEN** the store updates an existing item
- **THEN** it SHALL update `modified` or `lastmod` or `rev` field to current ISO 8601 timestamp

### Requirement: iCal UID Generation

The store SHALL generate RFC 5545-compliant UIDs for calendar events.

#### Scenario: UID format

- **WHEN** the store creates a new iCal event
- **THEN** it SHALL generate a UID in format `{uuid}@myjs.app` or similar globally unique format

### Requirement: vCard UID Generation

The store SHALL generate RFC 6350-compliant UIDs for contacts.

#### Scenario: UID format

- **WHEN** the store creates a new vCard contact
- **THEN** it SHALL generate a UID using UUID format `urn:uuid:{uuid}`

### Requirement: Type Safety

The store SHALL provide TypeScript interfaces for all data structures.

#### Scenario: Interface definitions

- **WHEN** TypeScript compilation occurs
- **THEN** the store SHALL export interfaces for Note, ICalEvent, VCard matching the Y.js schema

### Requirement: Error Handling

The store SHALL handle Y.js operation errors gracefully.

#### Scenario: Invalid ID handling

- **WHEN** an update or delete operation references a non-existent ID
- **THEN** the store SHALL log a warning and return without throwing

#### Scenario: Malformed data handling

- **WHEN** Y.js contains data that doesn't match expected schema
- **THEN** the store SHALL provide sensible defaults or skip the item with a warning

