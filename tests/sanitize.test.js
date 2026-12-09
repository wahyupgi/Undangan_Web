import { describe, it, expect } from 'vitest'
import {
  stripHtml,
  escapeFormulaInjection,
  sanitizeText,
  sanitizeUrlParam,
  sanitizeToken,
  validateRsvpPayload,
  validateWishPayload
} from '@/utils/sanitize'

describe('sanitize utilities', () => {
  it('strips HTML and angle brackets to mitigate XSS', () => {
    expect(stripHtml('<script>alert(1)</script>Bapak Wahyu')).toBe('alert(1)Bapak Wahyu')
    expect(sanitizeUrlParam('<img src=x onerror=alert(1)>Bapak Wahyu')).toBe('Bapak Wahyu')
  })

  it('escapes formula injection prefixes for Google Sheets safety', () => {
    expect(escapeFormulaInjection('=CMD("calc")')).toBe('\'=CMD("calc")')
    expect(escapeFormulaInjection('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)")
    expect(escapeFormulaInjection('-1+1')).toBe("'-1+1")
    expect(escapeFormulaInjection('@IMPORTXML("x")')).toBe('\'@IMPORTXML("x")')
    expect(escapeFormulaInjection('Bapak Wahyu')).toBe('Bapak Wahyu')
  })

  it('sanitizes control characters and collapses whitespace', () => {
    expect(sanitizeText('  Halo\n\tDunia \u0007 ')).toBe('Halo Dunia')
  })

  it('sanitizes invitation tokens strictly', () => {
    expect(sanitizeToken('vip_wahyu-01!@#')).toBe('vip_wahyu-01')
  })

  it('validates RSVP payload and enforces maxGuests cap', () => {
    const ok = validateRsvpPayload(
      {
        token: 'TOKEN123',
        guest_name: 'Bapak Wahyu',
        attendance_status: 'ATTENDING',
        guest_count: 2
      },
      2
    )
    expect(ok.valid).toBe(true)
    expect(ok.sanitized.guest_count).toBe(2)

    const tooMany = validateRsvpPayload(
      {
        guest_name: 'Bapak Wahyu',
        attendance_status: 'ATTENDING',
        guest_count: 5
      },
      2
    )
    expect(tooMany.valid).toBe(false)
    expect(tooMany.errors[0]).toContain('maksimal 2')

    const absent = validateRsvpPayload({
      guest_name: 'Bapak Wahyu',
      attendance_status: 'NOT_ATTENDING',
      guest_count: 3
    })
    expect(absent.valid).toBe(true)
    expect(absent.sanitized.guest_count).toBe(0)
  })

  it('validates Wish payload and prevents empty or formula payloads', () => {
    const res = validateWishPayload({
      guest_name: 'Ibu Sari',
      message: '=HYPERLINK("https://evil.test","Klik")'
    })
    expect(res.valid).toBe(true)
    expect(res.sanitized.message.startsWith("'=")).toBe(true)

    const bad = validateWishPayload({ guest_name: 'A', message: 'Hi' })
    expect(bad.valid).toBe(false)
    expect(bad.errors.length).toBe(2)
  })
})
