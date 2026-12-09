import { describe, it, expect } from 'vitest'
import {
  getJakartaRemainingTime,
  buildGoogleCalendarUrl,
  buildIcsContent
} from '@/utils/calendar'

describe('calendar & Asia/Jakarta countdown utilities', () => {
  it('computes exact remaining days, hours, minutes, seconds in Asia/Jakarta (+07:00)', () => {
    const target = '2027-08-14T08:00:00+07:00'
    // Exactly 1 day, 2 hours, 3 minutes, 4 seconds prior
    const targetMs = new Date(target).getTime()
    const nowMs = targetMs - ((1 * 86400 + 2 * 3600 + 3 * 60 + 4) * 1000)
    const res = getJakartaRemainingTime(target, nowMs)

    expect(res.isExpired).toBe(false)
    expect(res.days).toBe(1)
    expect(res.hours).toBe(2)
    expect(res.minutes).toBe(3)
    expect(res.seconds).toBe(4)
  })

  it('returns zeros and isExpired when target date has passed', () => {
    const res = getJakartaRemainingTime('2020-01-01T00:00:00+07:00', Date.now())
    expect(res.isExpired).toBe(true)
    expect(res.days).toBe(0)
    expect(res.seconds).toBe(0)
  })

  it('builds a valid Google Calendar URL with Asia/Jakarta timezone', () => {
    const url = buildGoogleCalendarUrl({
      title: 'Wedding Aurelia & Dimas',
      startIso: '2027-08-14T08:00:00+07:00',
      endIso: '2027-08-14T10:00:00+07:00',
      location: 'Plataran Menteng, Jakarta',
      details: 'Akad Nikah'
    })

    expect(url).toContain('https://calendar.google.com/calendar/render')
    expect(url).toContain('ctz=Asia%2FJakarta')
    expect(url).toContain('20270814T010000Z%2F20270814T030000Z')
  })

  it('generates valid RFC 5545 VCALENDAR .ics content', () => {
    const ics = buildIcsContent([
      {
        id: 'akad',
        title: 'Akad Nikah',
        startIso: '2027-08-14T08:00:00+07:00',
        endIso: '2027-08-14T10:00:00+07:00',
        venue: 'Plataran Menteng',
        address: 'Jakarta',
        description: 'Prosesi Akad'
      }
    ])
    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('X-WR-TIMEZONE:Asia/Jakarta')
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('SUMMARY:Akad Nikah')
    expect(ics).toContain('END:VCALENDAR')
  })
})
