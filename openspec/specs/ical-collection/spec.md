# ical-collection Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Event List View

The application SHALL display a list of calendar events.

#### Scenario: Display event list

- **WHEN** the user navigates to the Events section and ical collection is visible
- **THEN** the application SHALL render a list showing each event's summary, start datetime, and location

#### Scenario: Empty state

- **WHEN** no events exist
- **THEN** the application SHALL display "No events yet" with a "Create Event" button

#### Scenario: Sort by start date

- **WHEN** the event list is displayed
- **THEN** events SHALL be sorted by dtstart (earliest first)

### Requirement: Create Event

The application SHALL allow users to create new calendar events with required and optional fields.

#### Scenario: Create event form

- **WHEN** the user clicks "Create Event"
- **THEN** the application SHALL display a form with fields: summary (required), dtstart (required), dtend (required), location (optional), description (optional)

#### Scenario: Save new event

- **WHEN** the user submits the form with valid data
- **THEN** the application SHALL call `useDocStore().createICalEvent()` with the form data and generate uid, id, created, and lastmod fields automatically

#### Scenario: Datetime validation

- **WHEN** the user sets dtend before dtstart
- **THEN** the application SHALL show an error "End time must be after start time" and prevent submission

### Requirement: Edit Event

The application SHALL allow users to edit existing calendar events.

#### Scenario: Edit button

- **WHEN** the user clicks "Edit" on an event
- **THEN** the application SHALL open the event form pre-populated with current values

#### Scenario: Save edited event

- **WHEN** the user submits changes
- **THEN** the application SHALL call `useDocStore().updateICalEvent(id, changes)` and update the lastmod timestamp

### Requirement: Delete Event

The application SHALL allow users to delete calendar events.

#### Scenario: Delete confirmation

- **WHEN** the user clicks "Delete" on an event
- **THEN** the application SHALL show confirmation "Delete this event?"

#### Scenario: Confirm deletion

- **WHEN** the user confirms
- **THEN** the application SHALL call `useDocStore().deleteICalEvent(id)`

### Requirement: Datetime Input

The application SHALL provide datetime picker inputs for event start and end times.

#### Scenario: HTML5 datetime-local input

- **WHEN** the user interacts with dtstart or dtend fields
- **THEN** the application SHALL use HTML5 `<input type="datetime-local">` for easy date/time selection

#### Scenario: ISO 8601 storage

- **WHEN** datetime values are saved
- **THEN** they SHALL be stored in ISO 8601 format (YYYY-MM-DDTHH:mm:ssZ)

### Requirement: RFC 5545 Compliance

The application SHALL store events following RFC 5545 iCalendar specification (subset).

#### Scenario: Required fields

- **WHEN** an event is created
- **THEN** it SHALL include at minimum: uid, summary, dtstart, dtend, created, lastmod

#### Scenario: UID format

- **WHEN** an event is created
- **THEN** the uid SHALL be globally unique in format `{uuid}@myjs.app`

### Requirement: Collaborative Event Management

The application SHALL synchronize event changes across all connected clients.

#### Scenario: Remote event creation

- **WHEN** another client creates an event
- **THEN** the local client SHALL display it in the list within 2 seconds

#### Scenario: Remote event update

- **WHEN** another client edits an event
- **THEN** the local client SHALL reflect the changes immediately

#### Scenario: Remote event deletion

- **WHEN** another client deletes an event
- **THEN** the local client SHALL remove it from the list

### Requirement: Form Validation

The application SHALL validate event form inputs before submission.

#### Scenario: Required field validation

- **WHEN** the user attempts to submit without filling summary, dtstart, or dtend
- **THEN** the application SHALL display field-specific error messages and prevent submission

#### Scenario: Date range validation

- **WHEN** dtend is before or equal to dtstart
- **THEN** the application SHALL show an error and prevent submission

### Requirement: Download iCal File

The application SHALL allow users to download individual events as iCalendar (.ics) files.

#### Scenario: Download button display

- **WHEN** the event list is displayed
- **THEN** each event list item SHALL show a Download button

#### Scenario: Download iCal file

- **WHEN** the user clicks "Download" on an event
- **THEN** the application SHALL serialize the event to RFC 5545 iCalendar format and trigger a file download with MIME type `text/calendar` and filename `{event-summary}.ics`

#### Scenario: iCal RFC 5545 format

- **WHEN** serializing an event to iCal format
- **THEN** the output SHALL include: BEGIN:VCALENDAR, VERSION:2.0, PRODID, BEGIN:VEVENT, UID, DTSTART, DTEND, SUMMARY, DESCRIPTION, LOCATION, CREATED, LAST-MODIFIED, END:VEVENT, and END:VCALENDAR

#### Scenario: Timestamp formatting

- **WHEN** serializing event timestamps to iCal format
- **THEN** datetimes SHALL be formatted in iCal datetime format (YYYYMMDDTHHMMSSZ)

#### Scenario: Special character escaping

- **WHEN** event summary, description, or location contain special characters (commas, semicolons, newlines)
- **THEN** they SHALL be escaped per RFC 5545 (e.g., newlines as `\n`)

### Requirement: Share iCal via QR

The application SHALL allow users to share individual events via QR code.

#### Scenario: Share button display

- **WHEN** the event list is displayed
- **THEN** each event list item SHALL show a Share (QR) button

#### Scenario: Share button click

- **WHEN** the user clicks "Share" on an event
- **THEN** the application SHALL open a QR modal displaying a QR code encoding the full iCalendar data

#### Scenario: QR code content

- **WHEN** generating an iCal QR code
- **THEN** the QR code SHALL encode the complete RFC 5545 iCalendar text, allowing recipients to import the event directly

#### Scenario: Shareable URL for iCal

- **WHEN** the iCal QR modal is displayed
- **THEN** the application SHALL show a copyable URL containing the iCalendar data (base64-encoded or similar)

