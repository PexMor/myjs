## Why

The vCard collection lacks an edit button (present in notes and events collections), preventing users from modifying existing contacts. Additionally, users cannot download individual vCard or iCal entries in their native formats (.vcf/.ics with proper MIME types) or share them via QR codes, limiting data portability and collaboration options.

## What Changes

- Add Edit button to vCard contact list items (similar to notes and events)
- Add Download button to individual vCard and iCal entries
  - vCard downloads as `.vcf` file with MIME type `text/vcard`
  - iCal events download as `.ics` file with MIME type `text/calendar`
- Add Share (QR) button to individual vCard and iCal entries
  - Encodes the vCard/iCal data as a shareable QR code
  - Provides URL for direct data import
- Implement vCard and iCal format serialization utilities

## Impact

- Affected specs: `vcard-collection`, `ical-collection`, `qr-sharing`
- Affected code:
  - `src/app.tsx` - Add edit handler for contacts, add download/share buttons
  - `src/utils/vcard-format.ts` (new) - RFC 6350 vCard serialization
  - `src/utils/ical-format.ts` (new) - RFC 5545 iCalendar serialization
  - `src/utils/qr.ts` - Extend for vCard/iCal data sharing
  - `src/components/layout/qr-modal.tsx` - Support data sharing mode

