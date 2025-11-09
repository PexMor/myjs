# Design: Add Collaborative PIM Application

## Context

Building a collaborative personal information management (PIM) application that synchronizes data across multiple clients without requiring server-side storage. The MQTT broker acts purely as a message relay, and all data lives in Y.js CRDTs on client devices.

**Constraints:**

- MQTT brokers have configurable message size limits (default: 64 KiB)
- MQTT brokers have throughput limits requiring client-side rate limiting
- End-to-end encryption is mandatory (broker cannot read content)
- No user authentication system (access via shared secret only)
- Must work in modern browsers (IndexedDB, Web Crypto API, WebSocket)
- Zero-config deployment should be possible (with security warnings)

**Stakeholders:**

- End users: Need simple, private collaboration without accounts/servers
- Developers: Need clear separation of concerns and maintainable code

## Goals / Non-Goals

### Goals

- **Simplicity first**: Hardcoded defaults, single-file modules where possible
- **Privacy**: End-to-end encryption with no plaintext at broker
- **Reliability**: Offline-capable with ACK-based delivery guarantees
- **Flexibility**: Configurable broker, room, encryption key
- **Usability**: QR code sharing, responsive UI, intuitive CRUD operations
- **Separation of concerns**: Clean layers (UI → Zustand → Y.js → MQTT)

### Non-Goals

- User authentication or authorization systems
- Server-side data persistence
- Native mobile apps (web-only for MVP)
- Calendar grid views or advanced iCal features
- WYSIWYG markdown editing
- Version history UI (though Y.js supports undo/redo internally)

## Decisions

### 1. MQTT Provider Architecture

**Decision**: Implement custom binary protocol instead of using lib0 encoding

**Rationale**:

- Need fine-grained control over fragmentation and rate limiting
- Binary header (47 bytes) is compact and fixed-size for easy parsing
- Can include IV and metadata directly in frame
- Easier to debug and extend than lib0's variable-length encoding

**Frame Structure**:

```
Header (47 bytes):
  - version (1)
  - kind (1): 0=update, 1=sync-resp, 2=sync-req, 3=ack, 4=presence
  - flags (1)
  - messageId (16)
  - chunkIndex (2)
  - chunkTotal (2)
  - senderId (8)
  - timestamp (4)
  - iv (12)
Body: Encrypted payload (ciphertext)
```

**Trade-offs**:

- ✅ Explicit control over chunking and rate limiting
- ✅ Each frame is independently parseable
- ✅ AES-GCM IV included per-message
- ❌ More code than using existing Y.js providers
- ❌ Custom protocol requires documentation

### 2. Zustand as Y.js Wrapper

**Decision**: Use Zustand to wrap Y.js and hide CRDT complexity from UI components

**Rationale**:

- Preact components shouldn't interact with Y.js directly (tight coupling)
- Zustand provides familiar React-style hooks (`useDocStore()`)
- `Y.Map.deepObserve()` triggers Zustand updates for nested changes
- Clear API: `createNote(title, content)` instead of `ymap.set('id', new Y.Map(...))`
- Easier to test UI components with mocked store

**Architecture**:

```
Component → useDocStore() → Y.Map operations → Y.js Doc → MQTT Provider
                ↑                                  ↓
                └─────── deepObserve() ────────────┘
```

**Trade-offs**:

- ✅ Components remain framework-agnostic
- ✅ Single source of truth (Zustand reads from Y.js, doesn't duplicate state)
- ✅ Easy to add computed values or derived state
- ❌ Extra abstraction layer adds indirection
- ❌ deepObserve can be expensive on large docs (acceptable for PIM scale)

### 3. Three Collections: Notes, iCal, vCard

**Decision**: Use separate Y.Maps for each collection type instead of a unified "items" map

**Rationale**:

- Different schemas (note vs event vs contact) warrant separation
- Easier to implement collection visibility toggles
- Simpler to export/import by type
- Aligns with domain models (Markdown vs RFC 5545 vs RFC 6350)

**Schema**:

```typescript
doc.getMap('note'): Y.Map<string, Y.Map>   // id → note
doc.getMap('ical'): Y.Map<string, Y.Map>   // id → event
doc.getMap('vcard'): Y.Map<string, Y.Map>  // id → contact
```

**Trade-offs**:

- ✅ Type safety (can enforce schemas per collection)
- ✅ Clear intent (notes vs events vs contacts)
- ✅ Easy to add new collections later
- ❌ More repetitive CRUD code (mitigated by Zustand helpers)

### 4. Markdown for Notes

**Decision**: Use CommonMark Markdown with `marked` library for rendering

**Rationale**:

- Markdown is lightweight, plain-text, human-readable
- CommonMark is well-specified and widely supported
- `marked` is battle-tested and small (~10KB gzipped)
- Split view (source + preview) is simpler than WYSIWYG

**Trade-offs**:

- ✅ No complex rich-text CRDT sync issues
- ✅ Easy to edit in any text editor (portable)
- ✅ Fast rendering
- ❌ No inline editing (split view only)
- ❌ No GFM tables/task lists in MVP (can add later)

### 5. Hardcoded Default Encryption Key

**Decision**: Ship with `MZXW6YTBOI======` (base32 for "foobar") as default key with dismissible warning

**Rationale**:

- Enables zero-config deployment for testing/demos
- Warning banner educates users about security risk
- Users can override via config menu
- Simplifies onboarding (scan QR → instant collaboration)

**Security Warning**:

- Display: "⚠️ Using default encryption key. Your data is NOT private."
- Actions: "Change Key" (opens config) | "I Understand" (dismisses)
- Acknowledgment stored in `localStorage` per room

**Trade-offs**:

- ✅ Instant deployment without key generation
- ✅ Educational (highlights encryption importance)
- ✅ Easy to share test rooms
- ❌ Users might ignore warning and use default in production
- ❌ Default key is public knowledge (mitigated by warning)

### 6. QR Code Sharing

**Decision**: Encode full config (broker + room + secret) in base64 URL fragment

**Format**: `https://app-url/#/join?config=<base64-json>`

**Payload**:

```json
{
  "v": 1,
  "broker": "wss://test.mosquitto.org:8081/mqtt",
  "room": "my-room",
  "secret": "MZXW6YTBOI======"
}
```

**Rationale**:

- QR code + URL enables both scanning and copy/paste
- URL fragment (#) isn't sent to server (client-side only)
- base64 keeps QR code density reasonable
- Version field allows protocol evolution

**Trade-offs**:

- ✅ One-click/scan room joining
- ✅ No server-side room registry needed
- ✅ Works across platforms (desktop/mobile)
- ❌ Shared secret visible in QR/URL (educate users to share securely)
- ❌ Long URLs if custom brokers have long hostnames

### 7. IndexedDB Outbox for Reliability

**Decision**: Store outbound messages in IndexedDB until all peers ACK

**Rationale**:

- MQTT QoS 0/1 doesn't guarantee peer receipt (only broker receipt)
- Presence tracking identifies active peers
- ACKs confirm peer successfully decrypted and applied update
- Exponential backoff retry prevents flood

**Flow**:

1. Encrypt Y.js update → store in IDB with `pendingPeers` list
2. Send chunks via MQTT
3. Peers send encrypted ACK on successful decrypt/apply
4. Remove from IDB when all `pendingPeers` have ACKed

**Trade-offs**:

- ✅ Guarantees delivery to all active peers
- ✅ Survives browser refresh/reconnect
- ✅ Automatic retry on packet loss
- ❌ IDB overhead (~10ms per put/delete)
- ❌ Storage grows if peers stay offline (acceptable for PIM scale)

### 8. Bootstrap for UI

**Decision**: Use Bootstrap 5 + Bootstrap Icons instead of custom CSS or Tailwind

**Rationale**:

- Rapid prototyping with tested components
- Responsive grid out-of-box
- Accessible defaults (ARIA, keyboard nav)
- Bootstrap Icons integrate seamlessly
- Preact components can wrap Bootstrap JS behaviors

**Trade-offs**:

- ✅ Fast UI development
- ✅ Consistent design language
- ✅ Mobile-responsive by default
- ❌ ~25KB CSS bundle (acceptable for app)
- ❌ Bootstrap "look" (can customize themes later)

## Alternatives Considered

### Alternative 1: Use y-mqtt or y-websocket

**Rejected**: Existing Y.js providers don't handle fragmentation or rate limiting. Custom provider gives control over MQTT constraints.

### Alternative 2: Redux/MobX instead of Zustand

**Rejected**: Redux is verbose; MobX uses classes/decorators. Zustand is minimal (~1KB) and fits Preact hooks well.

### Alternative 3: Rich text editor (Quill, Slate) for notes

**Rejected**: Rich text CRDT sync is complex. Markdown is simpler and more portable.

### Alternative 4: Server-side room registry

**Rejected**: Adds deployment complexity and centralized point of failure. P2P aligns with privacy-first goals.

## Risks / Trade-offs

### Risk 1: Large documents with many items

**Mitigation**: Y.js handles CRDTs efficiently, but very large docs (>10K items) may slow deepObserve. For MVP, assume <1K items per collection. Future: lazy loading, pagination.

### Risk 2: Malicious peers with wrong encryption key

**Mitigation**: Decryption fails silently; no data corruption. Peers with wrong key can't participate. Future: HMAC-based authentication.

### Risk 3: MQTT broker reliability

**Mitigation**: Configurable broker allows switching. QoS 1 + ACKs provide application-level reliability. Future: multi-broker support.

### Risk 4: Browser compatibility

**Mitigation**: Target modern evergreen browsers (Chrome, Firefox, Safari, Edge). Use feature detection for IndexedDB, Web Crypto, WebSocket.

### Risk 5: Default key misuse in production

**Mitigation**: Prominent warning banner on every load. "Change Key" button in config. Education via docs.

## Migration Plan

**N/A**: Greenfield application, no migration needed.

## Open Questions

1. **Should we support multiple rooms simultaneously?**

   - Decision: No for MVP. Single room keeps complexity low. Can add later if needed.

2. **Should we persist Y.js doc to IndexedDB for faster reload?**

   - Decision: No for MVP. Let provider sync on connect. Adds complexity with stale data risks.

3. **Should collection visibility affect export/import?**

   - Decision: No. Export always includes all data. Visibility is UI-only preference.

4. **Should we add "Generate Random Key" button?**

   - Decision: Yes. Use Web Crypto API to generate 32-byte key, encode as base32.

5. **Should Markdown preview update on every keystroke or debounced?**
   - Decision: Debounce 300ms to avoid excessive re-renders.
