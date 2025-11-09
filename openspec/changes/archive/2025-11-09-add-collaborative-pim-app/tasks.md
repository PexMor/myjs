# Implementation Tasks

## 1. Project Setup

- [x] 1.1 Initialize Yarn v2 Berry with `yarn set version berry`
- [x] 1.2 Create `package.json` with dependencies (yjs, mqtt, preact, zustand, bootstrap, bootstrap-icons, qrcode, marked)
- [x] 1.3 Create `tsconfig.json` with strict mode, JSX factory `h`, target ES2020
- [x] 1.4 Create `vite.config.ts` with build output to `docs/app/`, Preact plugin
- [x] 1.5 Create `.yarnrc.yml` with nodeLinker configuration
- [x] 1.6 Run `yarn install` to install dependencies
- [x] 1.7 Create `src/main.tsx` entry point
- [x] 1.8 Create `public/index.html` with Bootstrap CSS/JS CDN links
- [x] 1.9 Test dev server with `yarn dev` and build with `yarn build`

## 2. MQTT Y.js Provider

- [x] 2.1 Create `src/utils/crypto.ts` with HKDF, base32/base58 decoding
- [x] 2.2 Create `src/utils/idb.ts` with IndexedDB helpers (openDb, get, put, delete, getAll)
- [x] 2.3 Create `src/utils/binary.ts` with header build/parse functions
- [x] 2.4 Create `src/providers/mqtt-yjs-provider.ts` skeleton with class structure
- [x] 2.5 Implement MQTT connection and topic subscription
- [x] 2.6 Implement encryption (AES-GCM) and key derivation (HKDF)
- [x] 2.7 Implement fragmentation logic (chunk large updates)
- [x] 2.8 Implement rate limiting (token bucket algorithm)
- [x] 2.9 Implement frame sending (kind 0/1/2)
- [x] 2.10 Implement frame receiving and reassembly
- [x] 2.11 Implement sync flow (sync-req → sync-resp)
- [x] 2.12 Implement presence beacons (kind 4)
- [x] 2.13 Implement ACK sending and receiving (kind 3)
- [x] 2.14 Implement IndexedDB outbox queue with retry logic
- [x] 2.15 Implement echo prevention (ignore own clientId)
- [x] 2.16 Add error handling and logging
- [x] 2.17 Test provider with two browser tabs

## 3. Zustand Y.js Store

- [x] 3.1 Create `src/stores/yjs-doc.ts` with singleton Y.Doc instance
- [x] 3.2 Create `src/types/collections.ts` with Note, ICalEvent, VCard interfaces
- [x] 3.3 Create `src/stores/use-doc-store.ts` skeleton with Zustand `create()`
- [x] 3.4 Implement Y.Map initialization for note/ical/vcard collections
- [x] 3.5 Set up `deepObserve()` on each Y.Map to trigger Zustand updates
- [x] 3.6 Implement `createNote()`, `updateNote()`, `deleteNote()` CRUD methods
- [x] 3.7 Implement `createICalEvent()`, `updateICalEvent()`, `deleteICalEvent()`
- [x] 3.8 Implement `createVCard()`, `updateVCard()`, `deleteVCard()`
- [x] 3.9 Implement collection visibility toggles and localStorage persistence
- [x] 3.10 Add computed selectors (e.g., `visibleNotes`, `sortedEvents`)
- [x] 3.11 Test store with Y.js updates from provider

## 4. Room Configuration Store & UI

- [x] 4.1 Create `src/stores/use-config-store.ts` for broker/room/secret config
- [x] 4.2 Load config from localStorage on init, save on changes
- [x] 4.3 Create `src/components/layout/config-modal.tsx` with form
- [x] 4.4 Add broker dropdown with predefined options + custom input
- [x] 4.5 Add room name text input
- [x] 4.6 Add shared secret text input with "Using default key" indicator
- [x] 4.7 Add "Generate Random Key" button (Web Crypto, base32 encode)
- [x] 4.8 Add connection status indicator (🔴/🟡/🟢 + peer count)
- [x] 4.9 Wire config changes to disconnect/reconnect provider
- [x] 4.10 Test config persistence across page reloads

## 5. Security Warning Banner

- [x] 5.1 Create `src/components/layout/security-banner.tsx`
- [x] 5.2 Check if using default key, show warning banner
- [x] 5.3 Add "Change Key" button (opens config modal)
- [x] 5.4 Add "I Understand" dismiss button
- [x] 5.5 Store acknowledgment in localStorage (per room)
- [x] 5.6 Hide banner if acknowledged and using non-default key
- [x] 5.7 Test banner display and dismissal

## 6. QR Code Sharing

- [x] 6.1 Create `src/utils/qr.ts` with config encode/decode functions
- [x] 6.2 Create `src/components/layout/qr-modal.tsx` with QR display
- [x] 6.3 Generate QR code using `qrcode` library (canvas or SVG)
- [x] 6.4 Show shareable URL with base64-encoded config
- [x] 6.5 Add "Copy URL" button with clipboard API
- [x] 6.6 Add QR modal trigger button in config menu
- [x] 6.7 Handle `#/join?config=` URL fragment on app load
- [x] 6.8 Auto-populate config from URL and connect
- [x] 6.9 Test QR code scanning between devices

## 7. Notes Collection UI

- [x] 7.1 Create `src/components/notes/note-list.tsx` with list view
- [x] 7.2 Create `src/components/notes/note-editor.tsx` with split view
- [x] 7.3 Add markdown textarea and preview pane using `marked`
- [x] 7.4 Debounce preview updates (300ms)
- [x] 7.5 Add "Create Note" button and modal/form
- [x] 7.6 Add "Edit Note" button (opens editor)
- [x] 7.7 Add "Delete Note" button with confirmation
- [x] 7.8 Implement sorting (by created date, by title)
- [x] 7.9 Wire UI to `useDocStore()` CRUD methods
- [x] 7.10 Test collaborative editing with two clients

## 8. iCal Events Collection UI

- [x] 8.1 Create `src/components/ical/event-list.tsx` with list view
- [x] 8.2 Create `src/components/ical/event-form.tsx` with datetime pickers
- [x] 8.3 Add form validation (required fields, dtstart < dtend)
- [x] 8.4 Add "Create Event" button and modal
- [x] 8.5 Add "Edit Event" button (opens form)
- [x] 8.6 Add "Delete Event" button with confirmation
- [x] 8.7 Implement sorting by start date
- [x] 8.8 Wire UI to `useDocStore()` CRUD methods
- [x] 8.9 Test collaborative event creation

## 9. vCard Contacts Collection UI

- [x] 9.1 Create `src/components/vcard/contact-list.tsx` with list view
- [x] 9.2 Create `src/components/vcard/contact-form.tsx` with multi-value fields
- [x] 9.3 Add dynamic email/phone/address inputs (add/remove)
- [x] 9.4 Add search input (filter by name, email, phone)
- [x] 9.5 Add "Create Contact" button and modal
- [x] 9.6 Add "Edit Contact" button (opens form)
- [x] 9.7 Add "Delete Contact" button with confirmation
- [x] 9.8 Wire UI to `useDocStore()` CRUD methods
- [x] 9.9 Test collaborative contact editing

## 10. Data Import/Export

- [x] 10.1 Create `src/utils/export.ts` with JSON export function
- [x] 10.2 Export all collections as single JSON object
- [x] 10.3 Create download link with blob + filename
- [x] 10.4 Create `src/utils/import.ts` with JSON import function
- [x] 10.5 Add "Overwrite" mode (clear Y.Maps, then import)
- [x] 10.6 Add "Append" mode (merge by ID, Y.js handles conflicts)
- [x] 10.7 Create `src/components/layout/import-export-menu.tsx`
- [x] 10.8 Add "Export Data" button
- [x] 10.9 Add "Import Data" button with file picker
- [x] 10.10 Add mode radio buttons (Overwrite / Append)
- [x] 10.11 Test export → import round-trip

## 11. UI Layout & Navigation

- [x] 11.1 Create `src/components/layout/header.tsx` with Bootstrap navbar
- [x] 11.2 Add collection toggle checkboxes in menu dropdown
- [x] 11.3 Wire visibility toggles to `useDocStore()`
- [x] 11.4 Create `src/components/layout/sidebar.tsx` or tabs for collections
- [x] 11.5 Show/hide collection views based on visibility preferences
- [x] 11.6 Add Bootstrap icons for visual indicators
- [x] 11.7 Ensure responsive layout (mobile/desktop)
- [x] 11.8 Add collapsible navigation on small screens
- [x] 11.9 Create `src/app.tsx` with main layout structure
- [x] 11.10 Test responsive behavior on different screen sizes

## 12. Final Integration & Testing

- [x] 12.1 Connect provider to Y.Doc in main.tsx
- [x] 12.2 Initialize Zustand store with Y.Doc and provider
- [x] 12.3 Test full flow: connect → create items → sync → disconnect → reconnect
- [x] 12.4 Test with 3+ simultaneous clients
- [x] 12.5 Test with different MQTT brokers
- [x] 12.6 Test offline mode (disconnect, make changes, reconnect)
- [x] 12.7 Test with large datasets (100+ items per collection)
- [x] 12.8 Test QR sharing end-to-end
- [x] 12.9 Test import/export with real data
- [x] 12.10 Fix any UI/UX issues discovered during testing

## 13. Documentation & Cleanup

- [x] 13.1 Update README.md with app description and setup instructions
- [x] 13.2 Add inline code comments for complex algorithms (crypto, chunking, ACKs)
- [x] 13.3 Document default config values in source
- [x] 13.4 Add LICENSE file if needed
- [x] 13.5 Remove any temporary test files or console.logs
- [x] 13.6 Run `yarn build` and test production build
- [x] 13.7 Deploy to GitHub Pages (docs/app/ directory)
- [x] 13.8 Test deployed app with public URL
- [x] 13.9 Create example QR code for demo room
- [x] 13.10 Mark OpenSpec change complete

## Dependencies

- Tasks 2.x (Provider) can start in parallel with Tasks 3.x (Store) using stub provider
- Tasks 4-6 (Config/Warning/QR) depend on Task 3 (Store exists)
- Tasks 7-9 (Collection UIs) depend on Task 3 (Store CRUD methods)
- Tasks 7-9 can be parallelized (independent collections)
- Task 10 (Import/Export) depends on Task 3 (Store exists)
- Task 11 (Layout) can start early but finalizes after Tasks 4-10
- Task 12 (Integration) requires all Tasks 1-11 complete
- Task 13 (Docs) can happen incrementally throughout
