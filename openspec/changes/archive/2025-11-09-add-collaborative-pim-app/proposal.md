# Proposal: Add Collaborative PIM Application

## Why

Build a lightweight, real-time collaborative web application for managing personal information (notes, calendar events, contacts) using Y.js CRDTs synchronized over MQTT. This fills a need for decentralized, end-to-end encrypted collaboration without server-side storage, supporting constrained MQTT brokers with limited message size and throughput.

**Key Drivers:**

- **Zero infrastructure**: No backend servers required; MQTT broker is just a message relay
- **Privacy-first**: End-to-end encryption with room-level access control
- **Offline-capable**: IndexedDB persistence with reliable delivery (ACK-based)
- **Low bandwidth**: Fragmentation and rate limiting for constrained networks
- **Easy deployment**: Hardcoded defaults enable instant deployment with optional customization

## What Changes

This change adds a complete greenfield application with the following components:

### New Capabilities

1. **mqtt-yjs-provider** - Custom Y.js provider for MQTT with:

   - Binary frame format (47-byte header + encrypted payload)
   - AES-GCM 256-bit encryption with HKDF key derivation
   - Fragmentation for configurable message size limits
   - Token bucket rate limiting for throughput constraints
   - Reliable delivery with IndexedDB queue and ACK tracking
   - Presence tracking and echo prevention

2. **zustand-yjs-store** - State management abstraction:

   - Wraps Y.js with Zustand for reactive Preact components
   - Uses `Y.Map.deepObserve()` for nested change detection
   - Exposes CRUD operations hiding Y.js complexity
   - Manages collection visibility preferences

3. **notes-collection** - Markdown note management:

   - Create, read, update, delete operations
   - Split-view editor (source + preview)
   - CommonMark rendering via `marked`
   - Auto-managed timestamps

4. **ical-collection** - Calendar event management:

   - CRUD for iCal events (RFC 5545 subset)
   - Form with datetime pickers and validation
   - List view with sorting and filtering

5. **vcard-collection** - Contact management:

   - CRUD for vCard contacts (RFC 6350 subset)
   - Multi-value fields (emails, phones, addresses)
   - Search functionality

6. **room-configuration** - Connection and room management:

   - Broker selection (predefined + custom)
   - Room name and shared secret inputs
   - Connection status indicator with peer count
   - Default encryption key with security warning banner
   - localStorage persistence

7. **qr-sharing** - Easy room sharing:

   - QR code generation with complete config (broker + room + secret)
   - Shareable URL with base64-encoded JSON payload
   - Auto-populate config from URL on app load

8. **data-import-export** - Data portability:

   - Export all collections as JSON
   - Import with overwrite or append modes
   - ID-based conflict resolution

9. **ui-layout** - Responsive Bootstrap interface:
   - Top navigation with room config menu
   - Collection-specific CRUD views
   - Responsive grid layout
   - Bootstrap icons

### Tech Stack

- **Frontend**: Preact + TypeScript + Vite
- **State**: Zustand + Y.js + MQTT.js
- **UI**: Bootstrap 5 + Bootstrap Icons
- **Markdown**: marked
- **QR**: qrcode
- **Build**: Yarn v2 Berry → `docs/app/`

## Impact

**Affected specs**: All new (greenfield)

- 9 new capability specs

**Affected code**: All new

- `src/providers/mqtt-yjs-provider.ts` (~800 lines, based on ChatGPT sketch)
- `src/stores/use-doc-store.ts` (~200 lines)
- `src/stores/use-config-store.ts` (~100 lines)
- `src/components/` (~15 components, ~1500 lines total)
- `src/utils/` (crypto, encoding, idb, qr helpers)
- Configuration files: `vite.config.ts`, `tsconfig.json`, `.yarnrc.yml`, `package.json`

**Dependencies added**:

- Runtime: `yjs`, `mqtt`, `preact`, `zustand`, `bootstrap`, `bootstrap-icons`, `qrcode`, `marked`
- Dev: `vite`, `@preact/preset-vite`, `typescript`, `@types/node`

**Build output**: `docs/app/` (for GitHub Pages deployment)

**No breaking changes**: This is a new application with no existing functionality to break.
