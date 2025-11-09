# mqtt-yjs-provider Specification

## Purpose
TBD - created by archiving change add-collaborative-pim-app. Update Purpose after archive.
## Requirements
### Requirement: Binary Frame Protocol

The provider SHALL use a fixed 47-byte binary header for all MQTT frames.

#### Scenario: Frame header structure

- **WHEN** the provider constructs an outbound frame
- **THEN** it SHALL create a header with: version (1 byte), kind (1 byte), flags (1 byte), messageId (16 bytes), chunkIndex (2 bytes BE), chunkTotal (2 bytes BE), senderId (8 bytes), timestamp (4 bytes BE), iv (12 bytes)

#### Scenario: Frame body contains ciphertext

- **WHEN** the provider sends update, sync-resp, or sync-req frames
- **THEN** the frame body SHALL contain AES-GCM ciphertext of the Y.js update data

### Requirement: End-to-End Encryption

The provider SHALL encrypt all Y.js updates and sync messages using AES-GCM 256-bit encryption.

#### Scenario: Key derivation from shared secret

- **WHEN** the provider is initialized with a shared secret (base32 or base58 encoded)
- **THEN** it SHALL derive an AES-256 key using HKDF-SHA256 with the shared secret as input key material, docId as salt, and "mqtt-yjs-v1" as info parameter

#### Scenario: Random IV per message

- **WHEN** the provider encrypts a message
- **THEN** it SHALL generate a random 12-byte IV using Web Crypto API and include it in the frame header

#### Scenario: Decryption failure handling

- **WHEN** the provider receives a frame that fails AES-GCM decryption
- **THEN** it SHALL log the error and discard the frame without crashing

### Requirement: Message Fragmentation

The provider SHALL fragment large Y.js updates into chunks that respect MQTT message size limits.

#### Scenario: Chunk size configuration

- **WHEN** the provider is configured with `maxChunkBytes` parameter
- **THEN** it SHALL split encrypted payloads into chunks where each chunk's total size (header + body) does not exceed `maxChunkBytes`

#### Scenario: Multi-chunk message assembly

- **WHEN** the provider receives all chunks of a fragmented message (chunkIndex 0 to chunkTotal-1)
- **THEN** it SHALL concatenate the encrypted bodies in order and decrypt the complete ciphertext

#### Scenario: Incomplete message timeout

- **WHEN** the provider receives some but not all chunks within 30 seconds
- **THEN** it SHALL discard the incomplete message and log a warning

### Requirement: Rate Limiting

The provider SHALL enforce client-side rate limiting to prevent broker disconnection due to flooding.

#### Scenario: Token bucket algorithm

- **WHEN** the provider is configured with `bytesPerSecond` and `burstBytes` parameters
- **THEN** it SHALL implement a token bucket with refill rate `bytesPerSecond` and capacity `burstBytes`

#### Scenario: Publish blocked when tokens exhausted

- **WHEN** the outbox has frames to send but available tokens are less than the next frame size
- **THEN** the provider SHALL wait until tokens refill before publishing

#### Scenario: Token refill timing

- **WHEN** the provider is connected
- **THEN** it SHALL refill tokens at a rate of `bytesPerSecond / 10` every 100ms

### Requirement: Reliable Delivery with ACKs

The provider SHALL queue outbound messages in IndexedDB and retry until all active peers acknowledge receipt.

#### Scenario: Message queued with peer snapshot

- **WHEN** the provider sends a Y.js update (kind 0, 1, or 2)
- **THEN** it SHALL store the message in IndexedDB with the list of currently known peers (excluding self)

#### Scenario: ACK processing

- **WHEN** the provider receives an ACK frame (kind 3) for a queued message
- **THEN** it SHALL remove the sending peer from the message's `pendingPeers` list

#### Scenario: Message removal on full ACK

- **WHEN** a queued message's `pendingPeers` list becomes empty
- **THEN** the provider SHALL delete the message from IndexedDB

#### Scenario: Exponential backoff retry

- **WHEN** a queued message has not been fully ACKed after initial send
- **THEN** the provider SHALL retry sending chunks with exponential backoff (min 500ms, max 60s)

### Requirement: Presence Tracking

The provider SHALL track active peers through periodic presence beacons.

#### Scenario: Send presence beacons

- **WHEN** the provider is connected
- **THEN** it SHALL send an encrypted presence frame (kind 4) every 15 seconds (configurable via `presenceMs`)

#### Scenario: Peer seen timestamp

- **WHEN** the provider receives any frame from a peer
- **THEN** it SHALL update that peer's last-seen timestamp

#### Scenario: Peer pruning

- **WHEN** the provider checks peer activity
- **THEN** it SHALL remove peers whose last-seen timestamp is older than 3× `presenceMs`

### Requirement: Echo Prevention

The provider SHALL ignore frames that originated from itself.

#### Scenario: ClientId matching

- **WHEN** the provider receives a frame with senderId matching its own clientId
- **THEN** it SHALL discard the frame without processing

#### Scenario: Unique clientId generation

- **WHEN** the provider is instantiated
- **THEN** it SHALL generate a random 8-byte clientId using Web Crypto API

### Requirement: Sync Protocol

The provider SHALL implement Y.js sync using state vectors and differential updates.

#### Scenario: Initial sync request

- **WHEN** the provider connects and subscribes to the MQTT topic
- **THEN** it SHALL send a sync-req frame (kind 2) containing the local Y.Doc state vector

#### Scenario: Sync response

- **WHEN** the provider receives a sync-req frame from another peer
- **THEN** it SHALL compute the diff between the peer's state vector and local doc using `Y.encodeStateAsUpdate()` and send it as a sync-resp frame (kind 1)

#### Scenario: Applying sync response

- **WHEN** the provider receives a sync-resp frame (kind 1)
- **THEN** it SHALL decrypt and apply the update to the local Y.Doc using `Y.applyUpdate()`

### Requirement: Connection Management

The provider SHALL handle MQTT connection lifecycle with automatic reconnection.

#### Scenario: Connection establishment

- **WHEN** the provider is constructed
- **THEN** it SHALL connect to the configured MQTT broker URL and subscribe to `{namespace}/{docId}/frames` topic

#### Scenario: Reconnection on disconnect

- **WHEN** the MQTT connection is lost
- **THEN** the provider SHALL automatically attempt to reconnect with 1-second interval (configurable via MQTT options)

#### Scenario: Resume queued sends on reconnect

- **WHEN** the provider reconnects after a disconnect
- **THEN** it SHALL resume sending any queued messages from IndexedDB

### Requirement: Frame Kinds

The provider SHALL support five frame kinds: update, sync-resp, sync-req, ack, and presence.

#### Scenario: Kind 0 (update)

- **WHEN** the local Y.Doc emits an update event
- **THEN** the provider SHALL encrypt the update and send it as kind 0 frame(s)

#### Scenario: Kind 1 (sync-resp)

- **WHEN** responding to a sync request
- **THEN** the provider SHALL send the differential update as kind 1 frame(s)

#### Scenario: Kind 2 (sync-req)

- **WHEN** requesting initial sync
- **THEN** the provider SHALL send the local state vector as kind 2 frame(s)

#### Scenario: Kind 3 (ack)

- **WHEN** successfully receiving and applying a kind 0, 1, or 2 message
- **THEN** the provider SHALL send a kind 3 ACK frame with the original messageId

#### Scenario: Kind 4 (presence)

- **WHEN** the presence beacon timer fires
- **THEN** the provider SHALL send a kind 4 frame with encrypted timestamp payload

### Requirement: Resource Cleanup

The provider SHALL clean up resources when destroyed.

#### Scenario: Destroy method

- **WHEN** the provider's `destroy()` method is called
- **THEN** it SHALL: disconnect MQTT client, stop token refill timer, stop presence timer, clear inbound assembly timeouts, remove Y.Doc update listener

