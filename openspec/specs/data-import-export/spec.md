# data-import-export Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Export All Data

The application SHALL export all collections (notes, events, contacts) as a single JSON file.

#### Scenario: Export menu option

- **WHEN** the user clicks "Export Data" in the menu
- **THEN** the application SHALL trigger a download of a JSON file named `myjs-export-{timestamp}.json`

#### Scenario: Export data format

- **WHEN** exporting data
- **THEN** the JSON SHALL contain top-level keys: `version` (1), `exported` (ISO timestamp), `note` (array), `ical` (array), `vcard` (array)

#### Scenario: Collection arrays

- **WHEN** exporting each collection
- **THEN** each item SHALL be serialized as a plain JavaScript object with all fields

### Requirement: Import Data

The application SHALL import data from JSON files created by export.

#### Scenario: Import menu option

- **WHEN** the user clicks "Import Data" in the menu
- **THEN** the application SHALL open a file picker accepting .json files

#### Scenario: Parse imported JSON

- **WHEN** a file is selected
- **THEN** the application SHALL parse the JSON and validate it has expected structure (version, note, ical, vcard keys)

### Requirement: Overwrite Mode

The application SHALL support importing data with complete replacement of existing data.

#### Scenario: Overwrite option

- **WHEN** the user selects "Overwrite" mode before importing
- **THEN** the application SHALL clear all Y.Maps (`note`, `ical`, `vcard`) before inserting imported items

#### Scenario: Confirmation prompt

- **WHEN** overwrite mode is selected
- **THEN** the application SHALL show a confirmation "This will delete all existing data. Continue?"

### Requirement: Append Mode

The application SHALL support importing data by merging with existing data.

#### Scenario: Append option

- **WHEN** the user selects "Append" mode before importing
- **THEN** the application SHALL add imported items to existing Y.Maps without clearing

#### Scenario: ID conflict resolution

- **WHEN** an imported item has the same ID as an existing item
- **THEN** the application SHALL replace the existing item (Y.js last-write-wins semantics)

### Requirement: Import Validation

The application SHALL validate imported data before applying.

#### Scenario: Schema validation

- **WHEN** parsing imported JSON
- **THEN** the application SHALL check that required fields exist for each item type (e.g., note requires id, title, content, created, modified)

#### Scenario: Invalid data handling

- **WHEN** an item fails validation
- **THEN** the application SHALL skip that item, log a warning, and continue importing valid items

#### Scenario: Empty import handling

- **WHEN** imported JSON has empty arrays for all collections
- **THEN** the application SHALL show a message "No data found in import file"

### Requirement: Progress Feedback

The application SHALL provide feedback during import operations.

#### Scenario: Import progress indication

- **WHEN** importing a large dataset (>100 items)
- **THEN** the application SHOULD show a progress indicator or "Importing..." message

#### Scenario: Import completion notification

- **WHEN** import completes successfully
- **THEN** the application SHALL show a success message "Imported X notes, Y events, Z contacts"

#### Scenario: Import error notification

- **WHEN** import fails due to parse error or file read error
- **THEN** the application SHALL show an error message "Import failed: {reason}"

### Requirement: File Download

The application SHALL create downloadable files using browser APIs.

#### Scenario: Blob creation

- **WHEN** exporting data
- **THEN** the application SHALL create a Blob with MIME type `application/json`

#### Scenario: Download trigger

- **WHEN** the Blob is created
- **THEN** the application SHALL create a temporary anchor element with download attribute and trigger a click to initiate download

### Requirement: Timestamp in Export Filename

The application SHALL include timestamp in export filenames for uniqueness.

#### Scenario: Filename format

- **WHEN** generating export filename
- **THEN** it SHALL use format `myjs-export-YYYYMMDD-HHmmss.json`

### Requirement: Version Compatibility

The application SHALL handle potential future version changes in export format.

#### Scenario: Export version field

- **WHEN** exporting data
- **THEN** the JSON SHALL include `"version": 1` at top level

#### Scenario: Import version checking

- **WHEN** importing data
- **THEN** the application SHALL check the version field and handle version 1, showing an error for unknown versions

### Requirement: Collaborative Import Sync

Imported data SHALL sync to other connected clients via Y.js.

#### Scenario: Import triggers Y.js updates

- **WHEN** data is imported into Y.Maps
- **THEN** Y.js SHALL generate updates that propagate to other connected clients

#### Scenario: Remote clients see imported data

- **WHEN** client A imports data
- **THEN** connected client B SHALL see the new items appear within 2 seconds

### Requirement: Data Integrity

The application SHALL preserve all fields during export/import cycle.

#### Scenario: Round-trip fidelity

- **WHEN** data is exported and then re-imported into a fresh doc
- **THEN** all fields (ids, timestamps, content, nested structures) SHALL match exactly

#### Scenario: Multi-value field preservation

- **WHEN** exporting/importing vCard contacts with multiple emails/phones
- **THEN** all array elements SHALL be preserved in correct order

