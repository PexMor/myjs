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

