## ADDED Requirements

### Requirement: Edit Contact Button

The application SHALL provide an Edit button for each contact in the list view.

#### Scenario: Edit button display

- **WHEN** the contact list is displayed
- **THEN** each contact list item SHALL show an Edit button alongside the Delete button

#### Scenario: Edit button click

- **WHEN** the user clicks "Edit" on a contact
- **THEN** the application SHALL open the contact form pre-populated with all current values including multi-value fields (email, tel)

#### Scenario: Save edited contact

- **WHEN** the user submits changes to an existing contact
- **THEN** the application SHALL call `useDocStore().updateVCard(id, changes)` and update the rev timestamp

### Requirement: Download vCard File

The application SHALL allow users to download individual contacts as vCard (.vcf) files.

#### Scenario: Download button display

- **WHEN** the contact list is displayed
- **THEN** each contact list item SHALL show a Download button

#### Scenario: Download vCard file

- **WHEN** the user clicks "Download" on a contact
- **THEN** the application SHALL serialize the contact to RFC 6350 vCard format and trigger a file download with MIME type `text/vcard` and filename `{contact-name}.vcf`

#### Scenario: vCard RFC 6350 format

- **WHEN** serializing a contact to vCard format
- **THEN** the output SHALL include: BEGIN:VCARD, VERSION:4.0, FN, N, EMAIL (multiple), TEL (multiple), ORG, TITLE, and END:VCARD fields

#### Scenario: Multi-value field serialization

- **WHEN** a contact has multiple emails or phone numbers
- **THEN** each value SHALL be output as a separate EMAIL or TEL line in the vCard

### Requirement: Share vCard via QR

The application SHALL allow users to share individual contacts via QR code.

#### Scenario: Share button display

- **WHEN** the contact list is displayed
- **THEN** each contact list item SHALL show a Share (QR) button

#### Scenario: Share button click

- **WHEN** the user clicks "Share" on a contact
- **THEN** the application SHALL open a QR modal displaying a QR code encoding the full vCard data

#### Scenario: QR code content

- **WHEN** generating a vCard QR code
- **THEN** the QR code SHALL encode the complete RFC 6350 vCard text, allowing recipients to import the contact directly

#### Scenario: Shareable URL for vCard

- **WHEN** the vCard QR modal is displayed
- **THEN** the application SHALL show a copyable URL containing the vCard data (base64-encoded or similar)

