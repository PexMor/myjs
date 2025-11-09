# Project Context

## Purpose

A lightweight, real-time collaborative web application for managing **iCalendar** and **vCard** data across multiple clients using **Y.js** CRDT synchronization over **MQTT**. The application provides decentralized, end-to-end encrypted collaboration with support for constrained MQTT brokers (limited message size and throughput).

### Key Goals

- Real-time synchronization of calendar events (iCal) and contacts (vCard) across multiple devices
- Support for low-bandwidth, message-size-constrained MQTT brokers
- End-to-end encryption for data privacy
- Offline-capable with IndexedDB persistence and reliable delivery (ACK-based)
- Responsive design for desktop and mobile devices
- Simple import/export for data portability

### How It Works (High Level)

1. **No server-side storage**: All data (notes, events, contacts) lives in Y.js CRDTs synchronized via MQTT
2. **Room-based collaboration**: Users join "rooms" (identified by room name + MQTT topic)
3. **Peer-to-peer sync**: Clients exchange encrypted Y.js updates through the MQTT broker
4. **Broker is just a message bus**: MQTT broker relays encrypted frames, cannot read content
5. **No authentication**: Access control is via shared encryption key knowledge
6. **Echo prevention**: Provider automatically ignores its own messages via client ID matching
7. **Automatic deployment**: Hardcoded defaults allow zero-config initial deployment (with security warning)
8. **QR code sharing**: Complete room configuration (broker + room + secret) encoded in scannable QR
9. **Zustand abstraction**: UI components use simple CRUD operations; Y.js complexity is hidden
10. **Deep reactivity**: All nested Y.js changes trigger Zustand updates via `deepObserve()`

## Tech Stack

### Frontend

- **Preact** - Lightweight React alternative (3KB)
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Bootstrap 5** - Responsive UI framework
- **Bootstrap Icons** - Icon library

### Data Synchronization

- **Y.js** - CRDT library for conflict-free replicated data
- **MQTT.js** - Browser MQTT client (WebSocket transport)
- **Custom MQTT Y.js Provider** - Handles fragmentation, rate limiting, encryption, and reliability

### Storage & Crypto

- **IndexedDB** - Client-side persistent storage for outbound message queue
- **Web Crypto API** - AES-GCM 256-bit encryption, HKDF key derivation

### Build & Package Management

- **Yarn v2 (Berry)** - Modern package manager with Plug'n'Play
- **Build target** - `docs/app/` directory (for easy GitHub Pages deployment)

## Project Conventions

### Code Style

- **TypeScript strict mode** enabled
- **ESM modules** throughout
- **PascalCase** for components and classes
- **camelCase** for functions, variables, and methods
- **kebab-case** for file names (e.g., `mqtt-yjs-provider.ts`)
- **SCREAMING_SNAKE_CASE** for constants
- **2-space indentation**
- **No semicolons** (where optional)
- **Single quotes** for strings
- **Trailing commas** in multi-line objects/arrays

### File Organization

```
/
├── docs/
│   └── app/               # Build output (Vite build target)
├── src/
│   ├── components/        # Preact components
│   │   ├── notes/         # Note CRUD components
│   │   ├── ical/          # iCal event CRUD components
│   │   ├── vcard/         # vCard contact CRUD components
│   │   ├── layout/        # Header, nav, menu components
│   │   └── shared/        # Shared UI components (modals, forms)
│   ├── providers/         # Y.js MQTT provider
│   │   └── mqtt-yjs-provider.ts
│   ├── stores/            # Zustand stores + Y.js wrapper
│   │   ├── use-doc-store.ts      # Main Zustand store wrapping Y.js
│   │   ├── use-config-store.ts   # Room/connection config store
│   │   └── yjs-doc.ts            # Y.js document instance
│   ├── utils/             # Utilities (crypto, encoding, idb, qr)
│   ├── types/             # TypeScript type definitions
│   ├── styles/            # CSS/SCSS files
│   ├── main.tsx           # Application entry point
│   └── app.tsx            # Root component
├── public/                # Static assets
├── openspec/              # OpenSpec project specifications
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### Architecture Patterns

#### Component Architecture

- **Functional components** with hooks (Preact hooks API)
- **Single responsibility** - one concern per component
- **Props down, events up** pattern
- **Presentational vs Container** separation where appropriate

#### State Management

- **Y.js shared types** as the single source of truth for collaborative data
- **Zustand store** wraps Y.js and provides reactive state to Preact components

  - Hides Y.js complexity from UI components
  - Uses `Y.Map.deepObserve()` to detect changes to any nested Y.js structures
  - Exposes simple CRUD operations for each collection (notes, ical, vcard)
  - Manages collection visibility preferences (hide/show in UI)
  - Example store API:

    ```typescript
    const useDocStore = create((set, get) => ({
      // Data (reactive from Y.js)
      notes: [],
      icalEvents: [],
      vcardContacts: [],

      // Visibility preferences
      visibleCollections: { note: true, ical: true, vcard: true },
      toggleCollection: (type) => { ... },

      // CRUD operations (interact with Y.js)
      createNote: (title, content) => { ... },
      updateNote: (id, changes) => { ... },
      deleteNote: (id) => { ... },
      // ... similar for ical, vcard

      // Internal: Y.js observer setup
      _initObservers: () => { ... }
    }))
    ```

- **Local Preact state** for UI-only concerns (open/closed menus, form editing state)
- **Separation of concerns**: Components → Zustand → Y.js → MQTT Provider

#### Y.js Data Schema

```typescript
// Root Y.Doc structure
doc.getMap('note'): Y.Map<string, Y.Map>   // Notes by ID
doc.getMap('ical'): Y.Map<string, Y.Map>   // iCal events by ID
doc.getMap('vcard'): Y.Map<string, Y.Map>  // vCard contacts by ID

// Note structure (Markdown-based)
Y.Map {
  id: string           // Unique identifier (UUID)
  title: string        // Note title
  content: string      // Markdown content
  created: string      // Creation timestamp (ISO 8601)
  modified: string     // Last modified timestamp (ISO 8601)
}

// iCal event structure (RFC 5545 subset)
Y.Map {
  id: string           // Unique identifier (UUID)
  uid: string          // iCal UID
  summary: string      // Event title
  dtstart: string      // Start datetime (ISO 8601)
  dtend: string        // End datetime (ISO 8601)
  description: string  // Event description
  location: string     // Event location
  created: string      // Creation timestamp
  lastmod: string      // Last modified timestamp
}

// vCard contact structure (RFC 6350 subset)
Y.Map {
  id: string           // Unique identifier (UUID)
  uid: string          // vCard UID
  fn: string           // Full name (formatted)
  n: Y.Map {           // Name components
    family: string
    given: string
    middle: string
    prefix: string
    suffix: string
  }
  email: Y.Array<string>    // Email addresses
  tel: Y.Array<string>      // Phone numbers
  adr: Y.Array<Y.Map>       // Addresses
  org: string               // Organization
  title: string             // Job title
  photo: string             // Photo URL or data URI
  created: string           // Creation timestamp
  rev: string               // Revision timestamp
}
```

#### MQTT Provider Architecture

- **Binary frame format** (47-byte header + encrypted payload)
- **Fragmentation** - splits large updates into configurable chunks (default 64 KiB)
- **Rate limiting** - token bucket algorithm (bytes/sec, configurable burst)
- **AES-GCM encryption** - 256-bit keys derived via HKDF from shared secret
- **Reliable delivery** - IndexedDB outbox queue with ACK tracking and exponential backoff retry
- **Presence tracking** - lightweight peer discovery via periodic beacons
- **Echo prevention** - provider ignores its own messages (detected via clientId in frame header)
- **Frame kinds**:
  - `0`: Y.js update (incremental change)
  - `1`: sync response (state diff)
  - `2`: sync request (state vector)
  - `3`: ACK (delivery confirmation)
  - `4`: presence beacon

#### Room/Topic Model

- **Room = Document ID + MQTT Topic**: Each collaborative session is a "room" identified by a unique `docId`
- **Topic structure**: `{namespace}/{docId}/frames` (e.g., `yjs/my-calendar-room/frames`)
- **Room isolation**: Different rooms use different topics and different encryption keys (via HKDF salt)
- **Room joining**: User provides or selects:
  - MQTT broker URL
  - Room name (becomes `docId`)
  - Shared secret (for encryption)
- **No server-side room registry**: Rooms are purely peer-to-peer; no central directory
- **Room persistence**: Last-used room configuration stored in `localStorage` for convenience

#### QR Code Sharing Protocol

- **Purpose**: Allow users to easily share complete room configuration via QR code or URL
- **Format**: `https://<app-url>/#/join?config=<base64>`
- **Config payload** (JSON, then base64-encoded):
  ```json
  {
    "v": 1, // Protocol version
    "broker": "wss://test.mosquitto.org:8081/mqtt",
    "room": "my-room-name",
    "secret": "MZXW6YTBOI======" // base32 or base58
  }
  ```
- **QR code generation**: Uses `qrcode` library to render canvas/SVG
- **URL handling**: App checks for `#/join?config=` on load and auto-populates config
- **Security consideration**: QR/URL contains sensitive shared secret; share cautiously
- **Display**: Modal shows QR code + copyable URL when user clicks "Share" button in config menu

### Testing Strategy

- **Manual testing** for MVP
- **Future**: Unit tests with Vitest for utilities and crypto functions
- **Future**: Component tests with Preact Testing Library
- **Browser compatibility**: Modern evergreen browsers (Chrome, Firefox, Safari, Edge)

### Git Workflow

- **Branch strategy**: `main` for stable releases
- **Commit conventions**: Conventional Commits format
  - `feat:` for new features
  - `fix:` for bug fixes
  - `docs:` for documentation
  - `refactor:` for code refactoring
  - `chore:` for build/tooling changes
- **OpenSpec workflow**: proposals in `openspec/changes/`, specs in `openspec/specs/`

## Domain Context

### Notes (Markdown)

- Format: **CommonMark Markdown** (via `marked` library)
- Primary use case: collaborative note-taking, documentation, journaling
- Supported syntax: Headers, lists, code blocks, links, images, emphasis, etc.
- Rendering: Live preview alongside or alternating with source editor
- Timestamps: Automatic `created` and `modified` fields (ISO 8601)
- Storage: Plain Markdown text in Y.js (no HTML storage)

### iCalendar (iCal)

- Standard: **RFC 5545** (Internet Calendaring and Scheduling Core Object Specification)
- Primary use case: calendar events, to-dos, journal entries
- Key properties: `VEVENT`, `VTODO`, `VJOURNAL`
- Datetime format: ISO 8601 / RFC 3339 (`YYYY-MM-DDTHH:mm:ssZ`)
- Import/Export format: `.ics` files (MIME type: `text/calendar`)

### vCard

- Standard: **RFC 6350** (vCard Format Specification)
- Primary use case: contact information (people, organizations)
- Key properties: `FN` (formatted name), `N` (name components), `EMAIL`, `TEL`, `ADR`
- Import/Export format: `.vcf` files (MIME type: `text/vcard`)

### Y.js CRDT Semantics

- **Conflict-free**: concurrent edits are automatically merged
- **Last-write-wins** for primitive values (strings, numbers)
- **Insert-order preserved** for arrays
- **Idempotent updates**: receiving the same update multiple times is safe
- **Tombstones**: deleted items remain in the CRDT structure but marked as deleted
- **Deep observation**: `Y.Map.deepObserve()` triggers callbacks on any nested change (used by Zustand)

## Important Constraints

### MQTT Broker Constraints

1. **Maximum message size**: Configurable (default: 64 KiB per MQTT publish)

   - Provider must fragment larger Y.js updates
   - Binary frame header: 47 bytes
   - Remaining space for ciphertext: `maxChunkBytes - 47`

2. **Maximum throughput**: Configurable (default: 200 KiB/s)

   - Provider enforces client-side rate limiting via token bucket
   - Prevents broker disconnection due to flooding
   - Burst capacity: configurable (default: 400 KiB)

3. **QoS levels**: Support QoS 0, 1, or 2 (configurable)

   - QoS 0: At most once (fire-and-forget)
   - QoS 1: At least once (recommended for reliability)
   - QoS 2: Exactly once (higher overhead)

4. **Topic structure**: `{namespace}/{docId}/frames`
   - Default namespace: `yjs`
   - docId: unique room/document identifier
   - Single topic for all frame types

### Security Constraints

1. **Encryption**: Mandatory AES-GCM 256-bit

   - Shared secret: base32 or base58 encoded
   - Key derivation: HKDF-SHA256 with docId as salt
   - Random IV per message (12 bytes, included in header)

2. **Default encryption key** (for easy deployment):

   - A **default shared secret is hardcoded** in the application source code
   - This allows instant deployment and testing without key configuration
   - **Security warning**: On first load, display a dismissible alert/banner:
     - Message: "You are using the default encryption key. Your data is NOT private. Anyone with access to this app can read your data."
     - Action: "Change Key" button → opens room configuration dialog
     - Dismissible: "I Understand" button → hides warning, stores acknowledgment in `localStorage`
     - Warning re-appears if user clears `localStorage` or uses incognito mode
   - Users can override the default key via room configuration UI

3. **No authentication**:

   - No user accounts, login, or passwords required
   - Room access is implicit: anyone with broker URL + room name + shared secret can join
   - This is by design for maximum simplicity and peer-to-peer operation

4. **Peer authentication**: Implicit via shared secret

   - Only clients with correct secret can decrypt/encrypt
   - Wrong key → decryption fails silently, no data corruption
   - No separate authentication handshake (room-level security)

5. **Data privacy**: End-to-end encrypted
   - MQTT broker cannot read message content
   - Broker only sees binary frames
   - **Exception**: When using default key, assume data is effectively public

### Browser Constraints

- **IndexedDB** required for reliable delivery queue
- **Web Crypto API** required for encryption
- **WebSocket** support required for MQTT over WSS/WS
- **ES2020+** features (async/await, optional chaining, nullish coalescing)

### Simplicity Constraints (from OpenSpec AGENTS.md)

- **Default to <100 lines** of new code per module
- **Single-file implementations** until proven insufficient
- **Avoid frameworks** without clear justification
- **Boring, proven patterns** over clever abstractions

## External Dependencies

### Required External Service

- **MQTT Broker** with WebSocket support
  - Protocol: MQTT 3.1.1 or 5.0 over WebSocket (`ws://` or `wss://`)
  - Authentication: Optional (username/password if broker requires)
  - Example brokers: Mosquitto, HiveMQ, EMQX, AWS IoT Core
  - Test broker: `wss://test.mosquitto.org:8081/mqtt` (public, no auth)

### Runtime Dependencies (npm)

- `yjs` - ^13.6.0 - CRDT library
- `mqtt` - ^5.0.0 - Browser MQTT client
- `preact` - ^10.19.0 - UI library
- `zustand` - ^4.5.0 - Lightweight state management
- `bootstrap` - ^5.3.0 - CSS framework
- `bootstrap-icons` - ^1.11.0 - Icon fonts
- `qrcode` - ^1.5.0 - QR code generation
- `marked` - ^11.0.0 - Markdown parser/renderer (for notes)

### Development Dependencies

- `vite` - ^5.0.0 - Build tool
- `@preact/preset-vite` - Preact plugin for Vite
- `typescript` - ^5.3.0 - Type checking
- `@types/node` - Node.js type definitions

### Configuration Files Required

1. **vite.config.ts**

   - Build target: `docs/app/`
   - Base path: `/` (or `/myjs/` for GitHub Pages)
   - Preact plugin configuration

2. **tsconfig.json**

   - Strict mode enabled
   - JSX factory: `h` (Preact)
   - Module resolution: `bundler`
   - Target: `ES2020`

3. **.yarnrc.yml**

   - Yarn v2 configuration
   - nodeLinker: `node-modules` (or `pnp` for Plug'n'Play)

4. **Application config (runtime)**
   - **Room configuration** (stored in `localStorage`):
     - MQTT broker URL (user-selectable from dropdown or custom input)
     - Room name / document ID (becomes MQTT topic suffix)
     - Shared secret (default hardcoded in source, user-overridable)
   - **Default values** (hardcoded in source):
     - Default broker: `wss://test.mosquitto.org:8081/mqtt`
     - Default room: `default-room`
     - Default shared secret: `MZXW6YTBOI======` (base32, "foobar" for easy testing)
     - MQTT namespace: `yjs`
     - QoS: `1` (at-least-once)
     - Max chunk bytes: `64 * 1024` (64 KiB)
     - Bytes per second: `200 * 1024` (200 KiB/s)
     - Burst capacity: `400 * 1024` (400 KiB)
     - Presence interval: `15000` ms (15 seconds)

## Application Features

### Core Features

1. **Real-time collaborative editing**

   - Multiple clients can edit iCal/vCard data simultaneously
   - Changes propagate instantly (subject to network latency)
   - Conflict-free merging via Y.js CRDTs

2. **Room configuration (via top-right menu)**

   - **Broker selection**: Dropdown with predefined brokers + custom URL input
     - Predefined: `wss://test.mosquitto.org:8081/mqtt`, others
   - **Room name**: Text input (becomes MQTT topic `{namespace}/{roomName}/frames`)
   - **Shared secret**: Text input (base32/base58)
     - Shows "Using default key" indicator when default is active
     - Optional "Generate Random Key" button
   - **Connection status indicator**:
     - 🔴 Disconnected / 🟡 Connecting / 🟢 Connected
     - Shows peer count (e.g., "Connected • 3 peers")
   - **QR Code sharing**: Button to display modal with QR code
     - Encodes complete session configuration: broker URL + room name + shared secret
     - Format: JSON object encoded as base64 in URL query string
     - Others can scan QR to instantly join same room with same config
     - Modal displays shareable URL as well (for copy/paste)
   - **Apply/Cancel** buttons to save/discard changes
   - Configuration persists in `localStorage`

3. **Security warning banner**

   - Displayed on first load if using default encryption key
   - Dismissible alert at top of page
   - Message: "⚠️ Using default encryption key. Your data is NOT private."
   - Actions: "Change Key" (opens config) | "I Understand" (dismisses)
   - Acknowledgment stored in `localStorage` (per room)

4. **Collection visibility toggle**

   - Menu option to show/hide each collection type (Notes, Events, Contacts)
   - Checkbox per collection type
   - Hidden collections don't appear in navigation or list views
   - Preference persists in `localStorage`
   - Useful for focused workflows (e.g., notes-only mode)

5. **Note management (Markdown)**

   - **CRUD operations**: Create, Read, Update, Delete notes
   - **List view**: Shows note titles with automatic date display
   - **Editor**: Split view (markdown source | rendered preview) or tabbed
   - **Markdown rendering**: Uses `marked` library for preview
   - **Auto-timestamp**: Created and modified dates auto-managed
   - **Sorting**: By created date (newest first) or title (alphabetical)

6. **iCal event management**

   - **CRUD operations**: Create, Read, Update, Delete calendar events
   - List view with sorting (by start date) and filtering
   - Form validation (required fields, datetime ranges)
   - Fields: summary, start/end datetime, location, description

7. **vCard contact management**

   - **CRUD operations**: Create, Read, Update, Delete contacts
   - List view with search (by name, email, phone)
   - Support for multiple emails, phones, addresses
   - Fields: name components, emails, phones, organization, title

8. **Import/Export**

   - Export entire database as JSON (includes all notes, iCal, vCard)
   - Import from JSON with two modes:
     - **Overwrite**: Clears existing data, replaces with import
     - **Append**: Merges imported data with existing (conflict resolution by ID)
   - Future: Native `.ics`, `.vcf`, and `.md` format support

9. **Responsive UI**
   - Bootstrap grid system
   - Mobile-first design
   - Touch-friendly controls
   - Collapsible navigation on small screens

### Room Switching & Management

- **Single active room**: Application connects to one room at a time
- **Switching rooms**:
  - Change room name or broker in configuration → triggers disconnect/reconnect
  - Data from previous room persists in Y.js doc (cached locally)
  - New room starts empty or syncs from peers in that room
- **Room isolation**: Each room has independent data and encryption key
- **No room list**: Application doesn't display available rooms (no discovery protocol)

### Non-Goals (Out of Scope for MVP)

- **User authentication**: Intentionally excluded; access control is via shared secret only
- **Room discovery**: No server-side room listing or directory
- **User presence names**: Peers are anonymous (only peer count shown)
- **WYSIWYG Markdown editor**: Notes use split view (source + preview), not inline rich editor
- **Markdown extensions**: Stick to CommonMark (no GFM tables, task lists, etc. for MVP)
- **Version history**: No built-in undo/redo beyond browser default (Y.js supports it, but not exposed)
- **Conflict UI**: Conflicts are auto-resolved by CRDTs; no manual merge UI needed
- Recurring events (iCal `RRULE`)
- Timezone handling (all datetimes in UTC)
- Calendar views (month/week/day grid)
- Rich text formatting in event/contact descriptions
- File attachments
- Email/SMS notifications
- Integration with external calendar services
- Server-side storage (fully P2P via MQTT)
- Multi-room simultaneous connections
- Password protection on QR codes (separate from room encryption)
