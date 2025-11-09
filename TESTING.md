# Testing Plan for Collaborative PIM Application

This document outlines manual testing procedures to validate the application meets all requirements.

## Test Environment Setup

### Prerequisites

- Two browser windows (or browsers) for multi-user testing
- Public MQTT broker access (test.mosquitto.org)
- Modern browser with WebSocket support

### Initial Setup

```bash
yarn dev
```

Open http://localhost:5173/ in two browser windows (Window A and Window B)

---

## Phase 1: Basic Functionality Tests

### Test 1.1: Application Loads

**Expected**: App loads successfully, shows "Connecting..." then "Connected"

**Steps**:

1. Open app
2. Check navbar shows "Collaborative PIM"
3. Verify connection indicator changes from "Connecting..." to "Connected"

**Result**: ✅ Pass / ❌ Fail

---

### Test 1.2: Security Warning Banner

**Expected**: Default key warning appears and is dismissible

**Steps**:

1. Fresh load (clear localStorage)
2. Verify orange warning banner appears below navbar
3. Click "I Understand" button
4. Verify banner disappears
5. Reload page
6. Verify banner stays dismissed

**Result**: ✅ Pass / ❌ Fail

---

## Phase 2: Room Configuration Tests

### Test 2.1: Configure Room

**Expected**: Can change broker, room, and secret

**Steps**:

1. Click gear icon (⚙️) → "Room Configuration"
2. Change room name to "test-room-123"
3. Click "Generate" button for new secret
4. Note the generated secret
5. Click "Apply"
6. Verify modal closes
7. Click gear icon again
8. Verify settings persisted

**Result**: ✅ Pass / ❌ Fail

---

### Test 2.2: Join Room from Another Client

**Expected**: Two clients can join same room

**Steps** (Window A):

1. Configure room: "test-collab", generate new secret
2. Click gear icon → "Share Room"
3. Copy the shareable URL

**Steps** (Window B): 4. Paste URL in address bar, press Enter 5. Verify app loads with same room config 6. Check connection shows "Connected • 1 peers"

**Result**: ✅ Pass / ❌ Fail

---

## Phase 3: Notes CRUD Tests

### Test 3.1: Create Note

**Expected**: Can create and view notes

**Steps** (Window A):

1. Ensure "Notes" tab is selected
2. Click "Create Note"
3. Enter title: "Test Note"
4. Enter content: "# Hello\nThis is **markdown**"
5. Verify live preview shows rendered markdown
6. Click "Save"
7. Verify note appears in list

**Result**: ✅ Pass / ❌ Fail

---

### Test 3.2: Real-time Note Sync

**Expected**: Note appears in other client

**Steps** (Window B):

1. Wait 1-2 seconds
2. Check "Notes" tab
3. Verify "Test Note" appears
4. Verify count shows (1) in tab

**Result**: ✅ Pass / ❌ Fail

---

### Test 3.3: Edit Note

**Expected**: Can edit existing note

**Steps** (Window A):

1. Click "Edit" on "Test Note"
2. Change title to "Updated Note"
3. Add more content
4. Click "Save"
5. Verify changes shown

**Steps** (Window B): 6. Wait 1-2 seconds 7. Verify title updated to "Updated Note"

**Result**: ✅ Pass / ❌ Fail

---

### Test 3.4: Delete Note

**Expected**: Deletion syncs across clients

**Steps** (Window A):

1. Click "Delete" on note
2. Confirm deletion
3. Verify note removed

**Steps** (Window B): 4. Wait 1-2 seconds 5. Verify note removed

**Result**: ✅ Pass / ❌ Fail

---

## Phase 4: Events CRUD Tests

### Test 4.1: Create Event

**Expected**: Can create calendar events

**Steps** (Window A):

1. Click "Events" tab
2. Click "Create Event"
3. Fill in:
   - Summary: "Team Meeting"
   - Start: Tomorrow 10:00 AM
   - End: Tomorrow 11:00 AM
   - Location: "Conference Room A"
   - Description: "Quarterly review"
4. Click "Save"
5. Verify event appears in list

**Result**: ✅ Pass / ❌ Fail

---

### Test 4.2: Event Sync

**Expected**: Event syncs to other client

**Steps** (Window B):

1. Click "Events" tab
2. Verify "Team Meeting" event appears
3. Verify all details (time, location, description)

**Result**: ✅ Pass / ❌ Fail

---

### Test 4.3: Edit Event

**Expected**: Can update events

**Steps** (Window A):

1. Click edit button on event
2. Change summary to "All Hands Meeting"
3. Click "Save"

**Steps** (Window B): 4. Wait 1-2 seconds 5. Verify updated summary

**Result**: ✅ Pass / ❌ Fail

---

### Test 4.4: Delete Event

**Expected**: Deletion syncs

**Steps** (Window A):

1. Delete event
2. Confirm

**Steps** (Window B): 3. Verify event removed

**Result**: ✅ Pass / ❌ Fail

---

## Phase 5: Contacts CRUD Tests

### Test 5.1: Create Contact

**Expected**: Can create contacts

**Steps** (Window A):

1. Click "Contacts" tab
2. Click "Create Contact"
3. Fill in:
   - Full Name: "John Doe"
   - Email: "john@example.com"
   - Click "+ Add Email", enter: "john.doe@work.com"
   - Phone: "+1-555-0123"
   - Organization: "Acme Corp"
   - Title: "Software Engineer"
4. Click "Save"
5. Verify contact appears

**Result**: ✅ Pass / ❌ Fail

---

### Test 5.2: Contact Sync

**Expected**: Contact syncs to other client

**Steps** (Window B):

1. Click "Contacts" tab
2. Verify "John Doe" appears
3. Verify both emails and phone number

**Result**: ✅ Pass / ❌ Fail

---

### Test 5.3: Search Contacts

**Expected**: Search filters contacts

**Steps** (Window A):

1. Create second contact: "Jane Smith"
2. Use search box, type "John"
3. Verify only John Doe shown
4. Clear search
5. Verify both contacts shown

**Result**: ✅ Pass / ❌ Fail

---

### Test 5.4: Delete Contact

**Expected**: Deletion syncs

**Steps** (Window A):

1. Delete "John Doe"
2. Confirm

**Steps** (Window B): 3. Verify contact removed

**Result**: ✅ Pass / ❌ Fail

---

## Phase 6: Collection Visibility Tests

### Test 6.1: Hide Collection

**Expected**: Can toggle collection visibility

**Steps**:

1. Click gear icon → hover over "Collections" menu
2. Uncheck "Events"
3. Verify "Events" tab disappears
4. Check "Events" again
5. Verify tab reappears

**Result**: ✅ Pass / ❌ Fail

---

### Test 6.2: Visibility Persists

**Expected**: Settings saved to localStorage

**Steps**:

1. Hide "Contacts"
2. Reload page
3. Verify "Contacts" tab still hidden
4. Re-enable for next tests

**Result**: ✅ Pass / ❌ Fail

---

## Phase 7: Import/Export Tests

### Test 7.1: Export Data

**Expected**: Can download JSON export

**Steps**:

1. Create 1 note, 1 event, 1 contact
2. Click gear icon → "Export Data"
3. Verify download starts
4. Open JSON file
5. Verify contains:
   - `version: 1`
   - `note` array with 1 item
   - `ical` array with 1 item
   - `vcard` array with 1 item

**Result**: ✅ Pass / ❌ Fail

---

### Test 7.2: Import Append Mode

**Expected**: Import appends to existing data

**Steps**:

1. Note current counts (e.g., 1 note, 1 event, 1 contact)
2. Click gear icon → "Import Data"
3. Select previous export file
4. When prompted, click "OK" (append mode)
5. Verify alert shows imported counts
6. Verify counts doubled (2 notes, 2 events, 2 contacts)

**Result**: ✅ Pass / ❌ Fail

---

### Test 7.3: Import Overwrite Mode

**Expected**: Import replaces all data

**Steps**:

1. Create fresh export with known data
2. Add extra items
3. Import the fresh export
4. When prompted, click "Cancel" (overwrite mode)
5. Verify only data from import present

**Result**: ✅ Pass / ❌ Fail

---

## Phase 8: QR Code Sharing Tests

### Test 8.1: Generate QR Code

**Expected**: QR code contains room config

**Steps**:

1. Configure custom room: "qr-test-room", custom secret
2. Click gear icon → "Share Room"
3. Verify QR code displays
4. Verify URL shown contains "/#/join?config="
5. Verify warning about encryption key

**Result**: ✅ Pass / ❌ Fail

---

### Test 8.2: Join via QR URL

**Expected**: Can join room via shared URL

**Steps**:

1. Copy shareable URL from QR modal
2. Open new browser window
3. Paste URL
4. Verify app loads with correct room config
5. Verify connected
6. Create note in new window
7. Verify appears in original window

**Result**: ✅ Pass / ❌ Fail

---

## Phase 9: MQTT Provider Tests

### Test 9.1: Connection Recovery

**Expected**: Reconnects after network interruption

**Steps**:

1. Verify connected
2. Open browser DevTools → Network tab
3. Set throttling to "Offline"
4. Verify status changes to "Disconnected"
5. Wait 5 seconds
6. Set back to "No throttling"
7. Verify reconnects within 1-2 seconds

**Result**: ✅ Pass / ❌ Fail

---

### Test 9.2: Presence Detection

**Expected**: Shows peer count

**Steps**:

1. Open second browser window with same room
2. Wait for connection
3. Verify peer count shows "1 peers"
4. Open third window
5. Verify "2 peers"
6. Close one window
7. Wait 30 seconds
8. Verify peer count decrements

**Result**: ✅ Pass / ❌ Fail

---

### Test 9.3: Echo Prevention

**Expected**: Doesn't show own messages as duplicates

**Steps**:

1. Single window
2. Create note
3. Verify appears only once in list
4. Check browser console logs
5. Verify no errors about duplicate updates

**Result**: ✅ Pass / ❌ Fail

---

### Test 9.4: Large Update Handling

**Expected**: Handles large notes (fragmentation)

**Steps**:

1. Create note with 10,000 characters (copy/paste long text)
2. Save
3. Verify saves successfully
4. In second window, verify entire content syncs
5. Check browser console for fragmentation logs

**Result**: ✅ Pass / ❌ Fail

---

## Phase 10: Security Tests

### Test 10.1: Wrong Secret = No Sync

**Expected**: Different secrets can't decrypt

**Steps** (Window A):

1. Configure room "security-test", secret "AAA"
2. Create note "Secret A"

**Steps** (Window B): 3. Configure room "security-test", secret "BBB" 4. Wait 10 seconds 5. Verify note does NOT appear 6. Check console for decryption errors

**Result**: ✅ Pass / ❌ Fail

---

### Test 10.2: Same Secret = Sync

**Expected**: Matching secrets enable sync

**Steps** (Window B):

1. Change secret to match Window A ("AAA")
2. Click Apply
3. Wait for reconnect
4. Verify "Secret A" note appears

**Result**: ✅ Pass / ❌ Fail

---

### Test 10.3: Key Generation

**Expected**: Generated keys are secure

**Steps**:

1. Open config modal
2. Click "Generate" 5 times
3. Verify each key is different
4. Verify keys are ~40+ characters (base32 of 32 bytes)

**Result**: ✅ Pass / ❌ Fail

---

## Phase 11: UI/UX Tests

### Test 11.1: Responsive Design

**Expected**: Works on mobile viewport

**Steps**:

1. Open DevTools → Toggle device toolbar
2. Select iPhone 12 Pro
3. Verify layout adapts
4. Test all tabs
5. Open config modal
6. Verify modal fits screen

**Result**: ✅ Pass / ❌ Fail

---

### Test 11.2: Markdown Rendering

**Expected**: Markdown renders correctly

**Steps**:

1. Create note with:

   ```
   # Heading 1
   ## Heading 2

   **Bold** and *italic*

   - List item 1
   - List item 2

   `code inline` and

   ```

   code block

   ```

   ```

2. Verify live preview renders all correctly
3. Save and reopen
4. Verify still renders

**Result**: ✅ Pass / ❌ Fail

---

### Test 11.3: Form Validation

**Expected**: Validates required fields

**Steps**:

1. Try to apply config with empty room name
2. Verify error message
3. Try to create event with empty summary
4. Verify handled gracefully

**Result**: ✅ Pass / ❌ Fail

---

## Phase 12: Performance Tests

### Test 12.1: Many Items

**Expected**: Handles 100+ items

**Steps**:

1. Import file with 100 notes
2. Verify loads within 2 seconds
3. Scroll through list
4. Verify smooth performance

**Result**: ✅ Pass / ❌ Fail

---

### Test 12.2: Rate Limiting

**Expected**: Respects rate limits

**Steps**:

1. Rapid-fire create 20 notes quickly
2. Verify all save successfully
3. Check console logs for rate limit messages
4. Verify second client receives all 20 (may take time)

**Result**: ✅ Pass / ❌ Fail

---

## Phase 13: Edge Cases

### Test 13.1: Concurrent Edits

**Expected**: CRDTs handle conflicts

**Steps**:

1. Open same note for editing in both windows
2. Edit different parts simultaneously
3. Save in both windows
4. Verify both edits preserved (merged)

**Result**: ✅ Pass / ❌ Fail

---

### Test 13.2: Browser Refresh During Edit

**Expected**: Recovers gracefully

**Steps**:

1. Start editing note
2. Hard refresh (Cmd/Ctrl + Shift + R)
3. Verify note still exists
4. Verify can continue editing

**Result**: ✅ Pass / ❌ Fail

---

### Test 13.3: Invalid Import File

**Expected**: Handles errors

**Steps**:

1. Try importing plain text file (not JSON)
2. Verify error message shown
3. Try importing malformed JSON
4. Verify error message shown

**Result**: ✅ Pass / ❌ Fail

---

## Summary

Total Tests: 39
Passed: **_ / 39
Failed: _** / 39

## Critical Issues

[List any critical issues found]

## Non-Critical Issues

[List minor issues or enhancements]

## Tested By

- Name: ******\_\_\_\_******
- Date: ******\_\_\_\_******
- Environment: ******\_\_\_\_******
