// iCalendar format utilities for RFC 5545 compliance

import type { ICalEvent } from '../types/collections'

/**
 * Escape special characters per RFC 5545
 */
function escapeICalValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')  // Backslash
    .replace(/\n/g, '\\n')   // Newline
    .replace(/,/g, '\\,')    // Comma
    .replace(/;/g, '\\;')    // Semicolon
}

/**
 * Format ISO 8601 datetime to iCal format (YYYYMMDDTHHMMSSZ)
 */
function formatICalDateTime(isoDate: string): string {
  const date = new Date(isoDate)
  const year = date.getUTCFullYear().toString()
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0')
  const day = date.getUTCDate().toString().padStart(2, '0')
  const hour = date.getUTCHours().toString().padStart(2, '0')
  const minute = date.getUTCMinutes().toString().padStart(2, '0')
  const second = date.getUTCSeconds().toString().padStart(2, '0')
  return `${year}${month}${day}T${hour}${minute}${second}Z`
}

/**
 * Fold lines to 75 octets per RFC 5545
 */
function foldLine(line: string): string {
  if (line.length <= 75) {
    return line
  }
  const lines: string[] = []
  let remaining = line
  while (remaining.length > 0) {
    if (lines.length === 0) {
      // First line can be up to 75 chars
      lines.push(remaining.substring(0, 75))
      remaining = remaining.substring(75)
    } else {
      // Continuation lines start with space and can be up to 74 chars (75 - 1 for space)
      lines.push(' ' + remaining.substring(0, 74))
      remaining = remaining.substring(74)
    }
  }
  return lines.join('\r\n')
}

/**
 * Add an iCal property with line folding
 */
function addProperty(name: string, value: string): string {
  return foldLine(`${name}:${value}`)
}

/**
 * Serialize an ICalEvent object to RFC 5545 iCalendar 2.0 format
 */
export function serializeICalEvent(event: ICalEvent): string {
  const lines: string[] = []
  
  // VCALENDAR wrapper
  lines.push('BEGIN:VCALENDAR')
  lines.push('VERSION:2.0')
  lines.push(addProperty('PRODID', '-//Collaborative PIM//NONSGML v1.0//EN'))
  lines.push('CALSCALE:GREGORIAN')
  
  // VEVENT
  lines.push('BEGIN:VEVENT')
  
  // UID - required
  lines.push(addProperty('UID', event.uid))
  
  // DTSTAMP - current timestamp (when the event was created in the calendar)
  lines.push(addProperty('DTSTAMP', formatICalDateTime(event.created)))
  
  // DTSTART - required
  lines.push(addProperty('DTSTART', formatICalDateTime(event.dtstart)))
  
  // DTEND - required
  lines.push(addProperty('DTEND', formatICalDateTime(event.dtend)))
  
  // SUMMARY - required
  lines.push(addProperty('SUMMARY', escapeICalValue(event.summary)))
  
  // DESCRIPTION
  if (event.description) {
    lines.push(addProperty('DESCRIPTION', escapeICalValue(event.description)))
  }
  
  // LOCATION
  if (event.location) {
    lines.push(addProperty('LOCATION', escapeICalValue(event.location)))
  }
  
  // CREATED
  lines.push(addProperty('CREATED', formatICalDateTime(event.created)))
  
  // LAST-MODIFIED
  lines.push(addProperty('LAST-MODIFIED', formatICalDateTime(event.lastmod)))
  
  // STATUS
  lines.push('STATUS:CONFIRMED')
  
  // SEQUENCE
  lines.push('SEQUENCE:0')
  
  // END VEVENT
  lines.push('END:VEVENT')
  
  // END VCALENDAR
  lines.push('END:VCALENDAR')
  
  return lines.join('\r\n') + '\r\n'
}

/**
 * Generate a filename for an iCal download
 */
export function generateICalFilename(event: ICalEvent): string {
  // Sanitize the summary for use in filename
  const sanitized = event.summary
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 50)
  return `${sanitized || 'event'}.ics`
}

