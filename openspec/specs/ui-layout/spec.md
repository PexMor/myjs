# ui-layout Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Bootstrap Integration

The application SHALL use Bootstrap 5 for responsive UI components and layout.

#### Scenario: Bootstrap CSS inclusion

- **WHEN** the application loads
- **THEN** Bootstrap 5 CSS SHALL be loaded via CDN or bundled assets

#### Scenario: Bootstrap JavaScript inclusion

- **WHEN** interactive Bootstrap components are used (modals, dropdowns)
- **THEN** Bootstrap 5 JavaScript SHALL be loaded

#### Scenario: Bootstrap Icons integration

- **WHEN** icons are needed in the UI
- **THEN** the application SHALL use Bootstrap Icons via CDN or bundled assets

### Requirement: Top Navigation Bar

The application SHALL provide a fixed top navigation bar with menu access.

#### Scenario: Navigation bar layout

- **WHEN** the application is displayed
- **THEN** a Bootstrap navbar SHALL appear at the top with: app title/logo (left), connection status indicator (center or right), configuration menu button (right)

#### Scenario: Responsive navbar

- **WHEN** viewed on mobile screens (<768px)
- **THEN** the navbar SHALL collapse menu items into a hamburger toggle button

### Requirement: Configuration Menu Access

The navigation bar SHALL provide access to configuration and utility functions.

#### Scenario: Dropdown menu trigger

- **WHEN** the user clicks the settings/menu button
- **THEN** a dropdown menu SHALL appear with options: Room Configuration, Share Room (QR), Collection Visibility, Import Data, Export Data

#### Scenario: Bootstrap dropdown component

- **WHEN** implementing the menu
- **THEN** it SHALL use Bootstrap's dropdown component for consistent behavior

### Requirement: Collection Visibility Toggles

The menu SHALL include checkboxes to show/hide each collection type.

#### Scenario: Visibility checkboxes

- **WHEN** the user opens the collection visibility section in menu
- **THEN** checkboxes SHALL appear for: Notes, Events, Contacts with current visibility state reflected

#### Scenario: Toggle action

- **WHEN** the user clicks a collection checkbox
- **THEN** the application SHALL call `useDocStore().toggleCollection(type)` and update the UI immediately

### Requirement: Main Content Area

The application SHALL provide a main content area for displaying collections.

#### Scenario: Content layout structure

- **WHEN** the application renders the main view
- **THEN** it SHALL use Bootstrap container and row/col grid for responsive layout

#### Scenario: Collection tabs or sections

- **WHEN** multiple collections are visible
- **THEN** the application SHALL display them as tabs or separate sections/panels

### Requirement: Responsive Grid Layout

The application SHALL adapt layout for desktop and mobile screens.

#### Scenario: Desktop layout

- **WHEN** viewed on screens ≥992px wide
- **THEN** the application SHALL use multi-column layout (e.g., sidebar + main content or 2-column grid)

#### Scenario: Mobile layout

- **WHEN** viewed on screens <768px wide
- **THEN** the application SHALL stack content in single column with full-width elements

#### Scenario: Touch-friendly controls

- **WHEN** viewed on touch devices
- **THEN** buttons and clickable elements SHALL be at least 44×44 CSS pixels for easy tapping

### Requirement: Modal Dialogs

The application SHALL use Bootstrap modals for forms and confirmations.

#### Scenario: Create/Edit forms in modals

- **WHEN** user creates or edits an item (note, event, contact)
- **THEN** the form SHALL appear in a Bootstrap modal with title, body, and footer (Cancel/Save buttons)

#### Scenario: Confirmation dialogs

- **WHEN** user performs destructive actions (delete)
- **THEN** a confirmation modal SHALL appear with appropriate messaging

### Requirement: Icon Usage

The application SHALL use Bootstrap Icons for visual indicators.

#### Scenario: Action button icons

- **WHEN** displaying action buttons (create, edit, delete, share)
- **THEN** each SHALL include an appropriate Bootstrap Icon (e.g., bi-plus, bi-pencil, bi-trash, bi-qr-code)

#### Scenario: Status icons

- **WHEN** displaying connection status
- **THEN** it SHALL use appropriate icons or emoji (🔴🟡🟢) for visual feedback

### Requirement: Collection List Views

The application SHALL display collections as styled lists or cards.

#### Scenario: Bootstrap list group

- **WHEN** displaying notes, events, or contacts
- **THEN** the application SHALL use Bootstrap list-group component or card components for each item

#### Scenario: Item actions

- **WHEN** hovering or clicking on a list item
- **THEN** action buttons (Edit, Delete) SHALL be accessible via inline buttons or dropdown menu

### Requirement: Form Styling

The application SHALL use Bootstrap form components for consistent input styling.

#### Scenario: Form control classes

- **WHEN** rendering input fields, textareas, selects
- **THEN** they SHALL use Bootstrap classes: form-control, form-label, form-check, etc.

#### Scenario: Validation feedback

- **WHEN** form validation fails
- **THEN** error messages SHALL use Bootstrap invalid-feedback class and is-invalid state

### Requirement: Security Banner Integration

The layout SHALL accommodate the security warning banner at the top.

#### Scenario: Banner placement

- **WHEN** the security warning banner is displayed
- **THEN** it SHALL appear below the navbar and above the main content as a Bootstrap alert

#### Scenario: Dismissible alert

- **WHEN** the banner is dismissible
- **THEN** it SHALL use Bootstrap's alert-dismissible class with a close button

### Requirement: Loading States

The application SHALL indicate loading or processing states.

#### Scenario: Spinner indication

- **WHEN** data is loading or a process is in progress
- **THEN** the application SHALL show a Bootstrap spinner component with appropriate text

### Requirement: Empty States

The application SHALL display helpful empty states when no data exists.

#### Scenario: Empty collection message

- **WHEN** a collection has no items
- **THEN** the application SHALL display a centered message with an action button (e.g., "No notes yet. Create your first note!")

### Requirement: Accessibility

The application SHALL follow basic accessibility practices.

#### Scenario: Semantic HTML

- **WHEN** rendering UI elements
- **THEN** the application SHALL use semantic HTML tags (nav, main, section, article, button, etc.)

#### Scenario: ARIA labels

- **WHEN** using icon-only buttons or non-obvious controls
- **THEN** appropriate aria-label or aria-labelledby attributes SHALL be provided

### Requirement: Color Scheme

The application SHALL use a consistent color scheme based on Bootstrap defaults or a custom theme.

#### Scenario: Bootstrap color utilities

- **WHEN** applying colors to elements
- **THEN** the application SHALL prefer Bootstrap color classes (primary, secondary, success, danger, warning, info) over custom CSS

### Requirement: Spacing and Typography

The application SHALL use Bootstrap spacing and typography utilities for consistency.

#### Scenario: Spacing utilities

- **WHEN** adding margins and padding
- **THEN** the application SHALL use Bootstrap spacing classes (m-_, p-_, mb-3, etc.)

#### Scenario: Typography classes

- **WHEN** displaying text
- **THEN** headings, paragraphs, and text elements SHALL use Bootstrap typography classes where appropriate

