## ADDED Requirements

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

