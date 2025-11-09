# room-configuration Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Configuration UI

The application SHALL provide a configuration interface for broker, room, and encryption settings.

#### Scenario: Access via menu

- **WHEN** the user clicks the settings/config button in the top-right menu
- **THEN** the application SHALL open a modal or panel with configuration options

#### Scenario: Configuration form fields

- **WHEN** the configuration UI is displayed
- **THEN** it SHALL show: broker URL (dropdown + custom input), room name (text input), shared secret (text input with "Using default key" indicator)

### Requirement: Broker Selection

The application SHALL provide predefined broker options and custom URL input.

#### Scenario: Predefined brokers

- **WHEN** the user clicks the broker dropdown
- **THEN** the application SHALL show at least: "wss://test.mosquitto.org:8081/mqtt" and an option for "Custom..."

#### Scenario: Custom broker URL

- **WHEN** the user selects "Custom..." from the dropdown
- **THEN** the application SHALL enable a text input for entering any wss:// or ws:// MQTT broker URL

### Requirement: Room Name Input

The application SHALL allow users to specify a room name.

#### Scenario: Room name field

- **WHEN** the user enters a room name
- **THEN** it SHALL be used as the docId for MQTT topic `{namespace}/{roomName}/frames`

#### Scenario: Room name validation

- **WHEN** the user enters an empty room name
- **THEN** the application SHALL prevent applying the configuration and show an error "Room name is required"

### Requirement: Shared Secret Management

The application SHALL allow users to view and change the encryption shared secret.

#### Scenario: Default key indicator

- **WHEN** the shared secret equals the hardcoded default (`MZXW6YTBOI======`)
- **THEN** the application SHALL display a badge or text "Using default key"

#### Scenario: Custom secret input

- **WHEN** the user enters a custom shared secret
- **THEN** the application SHALL accept base32 or base58 encoded strings

#### Scenario: Generate random key button

- **WHEN** the user clicks "Generate Random Key"
- **THEN** the application SHALL generate a 32-byte random key using Web Crypto API, encode it as base32, and populate the secret input field

### Requirement: Connection Status Indicator

The application SHALL display real-time connection status.

#### Scenario: Disconnected state

- **WHEN** the provider is not connected
- **THEN** the application SHALL show a red indicator (🔴) with text "Disconnected"

#### Scenario: Connecting state

- **WHEN** the provider is attempting to connect
- **THEN** the application SHALL show a yellow indicator (🟡) with text "Connecting..."

#### Scenario: Connected state

- **WHEN** the provider successfully connects
- **THEN** the application SHALL show a green indicator (🟢) with text "Connected"

#### Scenario: Peer count display

- **WHEN** connected with active peers
- **THEN** the application SHALL show peer count as "Connected • 3 peers"

### Requirement: Configuration Persistence

The application SHALL save configuration to localStorage and restore on reload.

#### Scenario: Save configuration

- **WHEN** the user applies configuration changes
- **THEN** the application SHALL save broker URL, room name, and shared secret to localStorage under key 'roomConfig'

#### Scenario: Load configuration

- **WHEN** the application initializes
- **THEN** it SHALL load configuration from localStorage and populate the config form, falling back to hardcoded defaults if not found

### Requirement: Configuration Application

The application SHALL apply configuration changes and reconnect the MQTT provider.

#### Scenario: Apply button

- **WHEN** the user clicks "Apply" or "Save"
- **THEN** the application SHALL: save config to localStorage, disconnect current provider, create new provider with new config, and reconnect

#### Scenario: Cancel button

- **WHEN** the user clicks "Cancel"
- **THEN** the application SHALL close the configuration UI without applying changes

### Requirement: Default Configuration

The application SHALL ship with sensible hardcoded defaults.

#### Scenario: Default values

- **WHEN** the application loads for the first time with no localStorage config
- **THEN** it SHALL use defaults: broker=`wss://test.mosquitto.org:8081/mqtt`, room=`default-room`, secret=`MZXW6YTBOI======`, namespace=`yjs`, qos=1

### Requirement: Security Warning Integration

The application SHALL integrate with the security warning banner based on config.

#### Scenario: Trigger warning on default key

- **WHEN** the shared secret matches the default value
- **THEN** the application SHALL ensure the security warning banner is displayed (unless already acknowledged)

#### Scenario: Clear warning on custom key

- **WHEN** the user changes to a non-default shared secret
- **THEN** the security warning acknowledgment SHALL be cleared (banner shown again on next default key use)

### Requirement: MQTT Provider Parameters

The application SHALL pass configuration to the MQTT provider constructor.

#### Scenario: Provider initialization

- **WHEN** applying new configuration
- **THEN** the application SHALL pass: url, docId (from room name), sharedSecret, qos, maxChunkBytes, bytesPerSecond, burstBytes, presenceMs, ns (namespace)

### Requirement: Configuration Validation

The application SHALL validate configuration inputs before applying.

#### Scenario: Invalid broker URL

- **WHEN** the user enters a broker URL not starting with ws:// or wss://
- **THEN** the application SHALL show an error "Invalid broker URL. Must start with ws:// or wss://"

#### Scenario: Empty room name

- **WHEN** the user attempts to apply with an empty room name
- **THEN** the application SHALL prevent submission with error "Room name cannot be empty"

#### Scenario: Invalid shared secret encoding

- **WHEN** the user enters a secret that is neither valid base32 nor base58
- **THEN** the application SHOULD show a warning "Secret appears to be invalid encoding" but allow it (auto-detection may fail on valid keys)

