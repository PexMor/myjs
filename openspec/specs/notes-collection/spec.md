# notes-collection Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Note List View

The application SHALL display a list of all notes with title and creation date.

#### Scenario: Display note list

- **WHEN** the user navigates to the Notes section and notes collection is visible
- **THEN** the application SHALL render a list showing each note's title and created timestamp

#### Scenario: Empty state

- **WHEN** no notes exist
- **THEN** the application SHALL display a message "No notes yet" with a "Create Note" button

#### Scenario: Sort order

- **WHEN** the note list is displayed
- **THEN** notes SHALL be sorted by created date (newest first) by default with option to sort by title alphabetically

### Requirement: Markdown Editor

The application SHALL provide a split-view editor for composing and previewing markdown notes.

#### Scenario: Split view layout

- **WHEN** the user opens a note for editing
- **THEN** the application SHALL display a textarea for markdown source on the left and rendered preview on the right

#### Scenario: Live preview with debounce

- **WHEN** the user types in the markdown textarea
- **THEN** the preview SHALL update after 300ms of inactivity

#### Scenario: Markdown rendering

- **WHEN** markdown content is rendered
- **THEN** the application SHALL use the `marked` library to convert CommonMark markdown to HTML

### Requirement: Create Note

The application SHALL allow users to create new notes.

#### Scenario: Create button

- **WHEN** the user clicks "Create Note" button
- **THEN** the application SHALL open a form or modal with title and content inputs

#### Scenario: Save new note

- **WHEN** the user submits the create form with a title
- **THEN** the application SHALL call `useDocStore().createNote(title, content)` and display the new note in the list

### Requirement: Edit Note

The application SHALL allow users to edit existing notes.

#### Scenario: Edit button

- **WHEN** the user clicks an "Edit" button on a note
- **THEN** the application SHALL open the markdown editor with the note's current title and content pre-populated

#### Scenario: Save edited note

- **WHEN** the user saves changes to a note
- **THEN** the application SHALL call `useDocStore().updateNote(id, {title, content})` and the modified timestamp SHALL be updated

### Requirement: Delete Note

The application SHALL allow users to delete notes.

#### Scenario: Delete button

- **WHEN** the user clicks a "Delete" button on a note
- **THEN** the application SHALL show a confirmation dialog "Delete this note? This cannot be undone."

#### Scenario: Confirm deletion

- **WHEN** the user confirms deletion
- **THEN** the application SHALL call `useDocStore().deleteNote(id)` and remove the note from the list

### Requirement: Auto-Save Timestamps

The application SHALL automatically manage note timestamps without user input.

#### Scenario: Creation timestamp

- **WHEN** a new note is created
- **THEN** the `created` field SHALL be set to the current ISO 8601 timestamp

#### Scenario: Modification timestamp

- **WHEN** a note is edited and saved
- **THEN** the `modified` field SHALL be updated to the current ISO 8601 timestamp

### Requirement: Collaborative Editing

The application SHALL synchronize note changes across all connected clients in real-time.

#### Scenario: Remote note creation

- **WHEN** another client creates a note
- **THEN** the local client SHALL display the new note in the list within 2 seconds (network latency dependent)

#### Scenario: Remote note update

- **WHEN** another client edits a note that is open locally
- **THEN** the local client SHALL reflect the changes in the editor view

#### Scenario: Remote note deletion

- **WHEN** another client deletes a note
- **THEN** the local client SHALL remove it from the list immediately

### Requirement: Markdown Safety

The application SHALL sanitize rendered markdown to prevent XSS attacks.

#### Scenario: HTML escaping

- **WHEN** markdown is rendered to preview
- **THEN** the application SHALL escape any raw HTML tags or use a sanitization library to prevent script execution

