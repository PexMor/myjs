# vcard-collection Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Contact List View

The application SHALL display a list of contacts with search capability.

#### Scenario: Display contact list

- **WHEN** the user navigates to the Contacts section and vcard collection is visible
- **THEN** the application SHALL render a list showing each contact's fn (formatted name), primary email, and primary phone

#### Scenario: Empty state

- **WHEN** no contacts exist
- **THEN** the application SHALL display "No contacts yet" with a "Create Contact" button

#### Scenario: Search contacts

- **WHEN** the user types in the search box
- **THEN** the application SHALL filter contacts by matching fn, email, or tel fields (case-insensitive)

### Requirement: Create Contact

The application SHALL allow users to create new contacts with multi-value fields.

#### Scenario: Create contact form

- **WHEN** the user clicks "Create Contact"
- **THEN** the application SHALL display a form with fields: fn (required), name components (family, given, middle, prefix, suffix), emails (multi-value), phones (multi-value), addresses (multi-value), org, title, photo URL

#### Scenario: Save new contact

- **WHEN** the user submits the form
- **THEN** the application SHALL call `useDocStore().createVCard()` and generate uid, id, created, and rev fields automatically

#### Scenario: Multi-value field management

- **WHEN** the user interacts with email, tel, or adr fields
- **THEN** the application SHALL provide "Add" and "Remove" buttons to manage multiple entries

### Requirement: Edit Contact

The application SHALL allow users to edit existing contacts.

#### Scenario: Edit button

- **WHEN** the user clicks "Edit" on a contact
- **THEN** the application SHALL open the contact form pre-populated with current values including all multi-value entries

#### Scenario: Save edited contact

- **WHEN** the user submits changes
- **THEN** the application SHALL call `useDocStore().updateVCard(id, changes)` and update the rev timestamp

### Requirement: Delete Contact

The application SHALL allow users to delete contacts.

#### Scenario: Delete confirmation

- **WHEN** the user clicks "Delete" on a contact
- **THEN** the application SHALL show confirmation "Delete this contact?"

#### Scenario: Confirm deletion

- **WHEN** the user confirms
- **THEN** the application SHALL call `useDocStore().deleteVCard(id)`

### Requirement: Name Components

The application SHALL support structured name fields per RFC 6350.

#### Scenario: Name structure

- **WHEN** a contact is created or edited
- **THEN** the n field SHALL store: family name, given name, middle name, prefix (Mr./Dr.), suffix (Jr./III) as separate components

#### Scenario: Formatted name derivation

- **WHEN** name components are provided but fn is empty
- **THEN** the application MAY auto-generate fn as "{given} {family}" or similar

### Requirement: RFC 6350 Compliance

The application SHALL store contacts following RFC 6350 vCard specification (subset).

#### Scenario: Required fields

- **WHEN** a contact is created
- **THEN** it SHALL include at minimum: uid, fn, created, rev

#### Scenario: UID format

- **WHEN** a contact is created
- **THEN** the uid SHALL be in format `urn:uuid:{uuid}`

### Requirement: Multi-Value Arrays

The application SHALL handle multi-value properties as Y.Arrays.

#### Scenario: Email array

- **WHEN** multiple email addresses are stored
- **THEN** they SHALL be stored in a Y.Array under the `email` key

#### Scenario: Phone array

- **WHEN** multiple phone numbers are stored
- **THEN** they SHALL be stored in a Y.Array under the `tel` key

#### Scenario: Address array

- **WHEN** multiple addresses are stored
- **THEN** each address SHALL be a Y.Map within a Y.Array under the `adr` key

### Requirement: Collaborative Contact Management

The application SHALL synchronize contact changes across all connected clients.

#### Scenario: Remote contact creation

- **WHEN** another client creates a contact
- **THEN** the local client SHALL display it in the list within 2 seconds

#### Scenario: Remote contact update

- **WHEN** another client edits a contact
- **THEN** the local client SHALL reflect the changes immediately

#### Scenario: Remote contact deletion

- **WHEN** another client deletes a contact
- **THEN** the local client SHALL remove it from the list

### Requirement: Form Validation

The application SHALL validate contact form inputs before submission.

#### Scenario: Required field validation

- **WHEN** the user attempts to submit without filling fn
- **THEN** the application SHALL display an error "Full name is required" and prevent submission

#### Scenario: Email format validation

- **WHEN** the user enters an invalid email address
- **THEN** the application SHOULD show a warning (non-blocking) about the format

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

