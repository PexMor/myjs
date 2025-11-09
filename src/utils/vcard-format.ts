// vCard format utilities for RFC 6350 compliance

import type { VCard } from '../types/collections'

/**
 * Escape special characters per RFC 6350
 */
function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')  // Backslash
    .replace(/\n/g, '\\n')   // Newline
    .replace(/,/g, '\\,')    // Comma
    .replace(/;/g, '\\;')    // Semicolon
}

/**
 * Fold lines to 75 octets per RFC 6350
 * (actually we'll use 75 characters as a simplification)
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
 * Add a vCard property with line folding
 */
function addProperty(name: string, value: string): string {
  return foldLine(`${name}:${value}`)
}

/**
 * Serialize a VCard object to RFC 6350 vCard 4.0 format
 */
export function serializeVCard(contact: VCard): string {
  const lines: string[] = []
  
  // BEGIN
  lines.push('BEGIN:VCARD')
  lines.push('VERSION:4.0')
  
  // UID
  lines.push(addProperty('UID', contact.uid))
  
  // FN (Formatted Name) - required
  lines.push(addProperty('FN', escapeVCardValue(contact.fn)))
  
  // N (Name components) - family;given;middle;prefix;suffix
  const n = contact.n
  const nameComponents = [
    escapeVCardValue(n.family || ''),
    escapeVCardValue(n.given || ''),
    escapeVCardValue(n.middle || ''),
    escapeVCardValue(n.prefix || ''),
    escapeVCardValue(n.suffix || '')
  ].join(';')
  lines.push(addProperty('N', nameComponents))
  
  // EMAIL (multiple)
  contact.email.forEach((email) => {
    if (email) {
      lines.push(addProperty('EMAIL', email))
    }
  })
  
  // TEL (multiple)
  contact.tel.forEach((tel) => {
    if (tel) {
      lines.push(addProperty('TEL', tel))
    }
  })
  
  // ORG
  if (contact.org) {
    lines.push(addProperty('ORG', escapeVCardValue(contact.org)))
  }
  
  // TITLE
  if (contact.title) {
    lines.push(addProperty('TITLE', escapeVCardValue(contact.title)))
  }
  
  // PHOTO (if present)
  if (contact.photo) {
    lines.push(addProperty('PHOTO', contact.photo))
  }
  
  // REV (Revision timestamp)
  lines.push(addProperty('REV', contact.rev))
  
  // END
  lines.push('END:VCARD')
  
  return lines.join('\r\n') + '\r\n'
}

/**
 * Generate a filename for a vCard download
 */
export function generateVCardFilename(contact: VCard): string {
  // Sanitize the name for use in filename
  const sanitized = contact.fn
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 50)
  return `${sanitized || 'contact'}.vcf`
}

