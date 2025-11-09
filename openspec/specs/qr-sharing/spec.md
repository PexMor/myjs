# qr-sharing Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: QR Code Generation

The application SHALL generate QR codes encoding complete room configuration.

#### Scenario: QR modal trigger

- **WHEN** the user clicks "Share Room" or similar button in the configuration menu
- **THEN** the application SHALL open a modal displaying a QR code and shareable URL

#### Scenario: QR code content

- **WHEN** generating the QR code
- **THEN** it SHALL encode a URL in format `https://{app-url}/#/join?config={base64-json}`

#### Scenario: Config payload structure

- **WHEN** encoding the config payload
- **THEN** it SHALL create a JSON object with fields: `v` (protocol version 1), `broker`, `room`, `secret` and encode it as base64

### Requirement: URL Generation

The application SHALL generate a shareable URL alongside the QR code.

#### Scenario: Display shareable URL

- **WHEN** the QR modal is displayed
- **THEN** the application SHALL show the full URL as copyable text

#### Scenario: Copy to clipboard

- **WHEN** the user clicks "Copy URL" button
- **THEN** the application SHALL use Clipboard API to copy the URL and show confirmation "Copied!"

### Requirement: QR Code Library Integration

The application SHALL use the `qrcode` npm library for QR generation.

#### Scenario: Canvas rendering

- **WHEN** rendering the QR code
- **THEN** the application SHALL use `qrcode.toCanvas()` or `qrcode.toDataURL()` to generate a visual QR code

#### Scenario: Error correction

- **WHEN** generating the QR code
- **THEN** it SHALL use error correction level 'M' (medium, 15% recovery) for balance between size and reliability

### Requirement: Config URL Parsing

The application SHALL detect and parse shared configuration URLs on app load.

#### Scenario: Hash fragment detection

- **WHEN** the application initializes with URL fragment `#/join?config=...`
- **THEN** it SHALL parse the config parameter and decode the base64 JSON

#### Scenario: Auto-populate configuration

- **WHEN** valid config is parsed from URL
- **THEN** the application SHALL populate the configuration form and optionally auto-connect (with user confirmation)

#### Scenario: Invalid config handling

- **WHEN** the config parameter is malformed or cannot be decoded
- **THEN** the application SHALL log an error, show a user-friendly message "Invalid share link", and ignore the config

### Requirement: Protocol Versioning

The application SHALL support protocol versioning in shared configs.

#### Scenario: Version field

- **WHEN** encoding config
- **THEN** it SHALL include `"v": 1` field

#### Scenario: Version checking on decode

- **WHEN** decoding a shared config
- **THEN** it SHALL check the `v` field and handle only version 1, showing an error for unknown versions

### Requirement: Security Considerations

The application SHALL warn users about security implications of sharing QR codes.

#### Scenario: Security notice in modal

- **WHEN** the QR sharing modal is displayed
- **THEN** it SHALL show a notice "This QR code contains your encryption key. Share only with trusted collaborators."

#### Scenario: Default key warning

- **WHEN** sharing with the default encryption key
- **THEN** the application SHALL display an additional warning "You are using the default key. Anyone with this app can read your data."

### Requirement: Base64 Encoding

The application SHALL use URL-safe base64 encoding for config payloads.

#### Scenario: Encoding format

- **WHEN** encoding config to base64
- **THEN** it SHALL use standard base64 encoding (or URL-safe base64url variant)

#### Scenario: Decoding robustness

- **WHEN** decoding base64 config
- **THEN** it SHALL handle both standard and URL-safe base64 formats gracefully

### Requirement: QR Modal UX

The application SHALL provide a user-friendly QR sharing interface.

#### Scenario: Modal layout

- **WHEN** the QR modal is displayed
- **THEN** it SHALL show: QR code (centered), shareable URL (selectable text), "Copy URL" button, security notice, and "Close" button

#### Scenario: Mobile responsiveness

- **WHEN** viewed on mobile devices
- **THEN** the QR code SHALL scale appropriately and the URL text SHALL wrap or scroll

### Requirement: URL State Management

The application SHALL clean up the URL fragment after processing shared config.

#### Scenario: Remove config parameter

- **WHEN** the application successfully processes `#/join?config=...`
- **THEN** it SHOULD replace the URL with base path (e.g., `#/`) to avoid re-applying config on refresh

### Requirement: Cross-Platform Compatibility

The QR code and URL sharing SHALL work across desktop and mobile platforms.

#### Scenario: Desktop to mobile

- **WHEN** a user scans a QR code from desktop app with mobile device
- **THEN** the mobile browser SHALL open the app and auto-populate configuration

#### Scenario: Mobile to desktop

- **WHEN** a user shares a URL from mobile to desktop via messaging app
- **THEN** the desktop browser SHALL open the app and parse the config correctly

