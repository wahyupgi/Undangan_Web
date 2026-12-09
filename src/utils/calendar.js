/**
 * Calculates remaining days, hours, minutes, seconds toward an ISO timestamp
 * with explicit timezone offset (e.g. +07:00 for Asia/Jakarta).
 */
export function getJakartaRemainingTime(targetIso, nowMs = Date.now()) {
  const targetMs = new Date(targetIso).getTime()
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, totalMs: 0 }
  }

  const diff = Math.max(0, targetMs - nowMs)
  const isExpired = diff === 0

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  return { days, hours, minutes, seconds, isExpired, totalMs: diff }
}

function toUtcCompact(isoString) {
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  return d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z')
}

export function buildGoogleCalendarUrl({ title, startIso, endIso, location, details }) {
  const start = toUtcCompact(startIso)
  const end = toUtcCompact(endIso)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'Wedding Celebration',
    dates: `${start}/${end}`,
    details: details || '',
    location: location || '',
    ctz: 'Asia/Jakarta'
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

function escapeIcsText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

export function buildIcsContent(events, calendarTitle = 'The Wedding of Wahyu & Evi') {
  const stamp = toUtcCompact(new Date().toISOString())
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WahyuEvi//WeddingInvitation//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarTitle)}`,
    'X-WR-TIMEZONE:Asia/Jakarta'
  ]

  events.forEach((ev, idx) => {
    lines.push('BEGIN:VEVENT')
    lines.push(`UID:wedding-${ev.id || idx}-${stamp}@wahyuevi.id`)
    lines.push(`DTSTAMP:${stamp}`)
    lines.push(`DTSTART:${toUtcCompact(ev.startIso)}`)
    lines.push(`DTEND:${toUtcCompact(ev.endIso)}`)
    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`)
    lines.push(`LOCATION:${escapeIcsText(`${ev.venue || ''}${ev.address ? `, ${ev.address}` : ''}`)}`)
    lines.push(`DESCRIPTION:${escapeIcsText(ev.description || '')}`)
    lines.push('END:VEVENT')
  })

  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function downloadIcsFile(events, filename = 'Wahyu-Evi-Wedding.ics', calendarTitle) {
  const content = buildIcsContent(events, calendarTitle)
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
