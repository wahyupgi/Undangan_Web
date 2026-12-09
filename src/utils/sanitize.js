const HTML_TAGS_RE = /<[^>]*>/g
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/

function removeControlChars(str) {
  let out = ''
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    if (
      code === 9 ||
      code === 10 ||
      code === 13 ||
      (code >= 32 && code !== 127)
    ) {
      out += str[i]
    }
  }
  return out
}

export function stripHtml(value) {
  if (typeof value !== 'string') return ''
  return value.replace(HTML_TAGS_RE, '').replace(/[<>]/g, '')
}

export function escapeFormulaInjection(value) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (FORMULA_PREFIX_RE.test(trimmed)) {
    return `'${trimmed}`
  }
  return trimmed
}

export function sanitizeText(value, maxLength = 500) {
  const cleaned = removeControlChars(stripHtml(String(value ?? '')))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)

  return escapeFormulaInjection(cleaned)
}

export function sanitizeName(value, maxLength = 80) {
  return sanitizeText(value, maxLength)
}

export function sanitizeUrlParam(value, maxLength = 80) {
  if (typeof value !== 'string') return ''
  return removeControlChars(stripHtml(value))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

export function sanitizeToken(value) {
  if (typeof value !== 'string') return ''
  return value
    .trim()
    .replace(/[^A-Za-z0-9_-]/g, '')
    .slice(0, 64)
}

export function buildInviteLinkSlug(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export function validateRsvpPayload(payload, maxAllowedGuests = 2) {
  const errors = []
  const guestName = sanitizeName(payload?.guest_name, 80)
  const status = String(payload?.attendance_status || '').toUpperCase()
  const rawCount = Number(payload?.guest_count ?? 0)
  const cap = Math.max(1, Math.min(10, Number(maxAllowedGuests) || 2))

  if (!guestName || guestName.length < 2) {
    errors.push('Nama tamu minimal 2 karakter.')
  }

  if (!['ATTENDING', 'NOT_ATTENDING'].includes(status)) {
    errors.push('Pilih status kehadiran yang valid.')
  }

  let guestCount = 0
  if (status === 'ATTENDING') {
    if (!Number.isInteger(rawCount) || rawCount < 1) {
      errors.push('Jumlah tamu minimal 1 orang jika hadir.')
    } else if (rawCount > cap) {
      errors.push(`Jumlah tamu maksimal ${cap} orang sesuai undangan Anda.`)
    } else {
      guestCount = rawCount
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      token: sanitizeToken(payload?.token || ''),
      invite_to: sanitizeUrlParam(payload?.invite_to || '', 80),
      guest_name: guestName,
      attendance_status: status,
      guest_count: guestCount,
      website: String(payload?.website || '').trim()
    }
  }
}

export function validateWishPayload(payload) {
  const errors = []
  const guestName = sanitizeName(payload?.guest_name, 80)
  const message = sanitizeText(payload?.message, 450)

  if (!guestName || guestName.length < 2) {
    errors.push('Nama pengirim minimal 2 karakter.')
  }

  if (!message || message.length < 3) {
    errors.push('Ucapan dan doa minimal 3 karakter.')
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      token: sanitizeToken(payload?.token || ''),
      guest_name: guestName,
      message,
      website: String(payload?.website || '').trim()
    }
  }
}
