## MODIFIED Requirements

### Requirement: QR Code Generation

The application SHALL generate QR codes encoding complete room configuration or individual vCard/iCal data.

#### Scenario: QR modal trigger

- **WHEN** the user clicks "Share Room" button in the configuration menu OR clicks "Share" on a contact/event
- **THEN** the application SHALL open a modal displaying a QR code and shareable content

#### Scenario: QR code content - room sharing

- **WHEN** generating a QR code for room sharing
- **THEN** it SHALL encode a URL in format `https://{app-url}/#/join?config={base64-json}`

#### Scenario: QR code content - vCard/iCal sharing

- **WHEN** generating a QR code for vCard or iCal data
- **THEN** it SHALL encode a data URL in format `https://{app-url}/#/import?type={vcard|ical}&data={base64-data}`

#### Scenario: Config payload structure

- **WHEN** encoding the config payload
- **THEN** it SHALL create a JSON object with fields: `v` (protocol version 1), `broker`, `room`, `secret` and encode it as base64

## ADDED Requirements

### Requirement: Data Sharing Mode

The application SHALL support sharing individual vCard and iCal entries via QR codes.

#### Scenario: QR modal mode parameter

- **WHEN** opening the QR modal
- **THEN** the caller SHALL specify mode: `room` (room configuration) or `data` (vCard/iCal data)

#### Scenario: Data mode display

- **WHEN** the QR modal is opened in data mode
- **THEN** it SHALL display a QR code encoding the serialized vCard or iCal data, a data preview, and a copyable URL

#### Scenario: Data URL format

- **WHEN** generating a shareable URL for vCard/iCal data
- **THEN** it SHALL use format `https://{app-url}/#/import?type={vcard|ical}&data={base64}`

#### Scenario: Data import from QR

- **WHEN** the application loads with URL fragment `#/import?type=vcard&data=...` or `#/import?type=ical&data=...`
- **THEN** it SHALL decode the data, parse the vCard/iCal, and prompt the user to import (add to their collection)

### Requirement: vCard/iCal Format Encoding

The application SHALL serialize vCard and iCal entries to RFC-compliant text format for sharing.

#### Scenario: vCard serialization

- **WHEN** sharing a vCard contact
- **THEN** the application SHALL serialize it to RFC 6350 vCard 4.0 text format

#### Scenario: iCal serialization

- **WHEN** sharing an iCal event
- **THEN** the application SHALL serialize it to RFC 5545 iCalendar 2.0 text format

#### Scenario: Base64 encoding for URL

- **WHEN** encoding vCard/iCal data in a URL
- **THEN** the application SHALL base64-encode the serialized text for URL-safe transmission

