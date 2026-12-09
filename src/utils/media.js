const DIRECT_EXT_RE = /\.(avif|webp|png|jpe?g|gif|svg)(\?.*)?$/i

/**
 * Normalizes external photo URLs. Converts Google Drive file sharing links
 * (https://drive.google.com/file/d/<ID>/view or ?id=<ID>) into direct image URLs.
 */
export function normalizeImageUrl(raw) {
  const value = String(raw || '').trim()
  if (!value) return ''

  const driveFileMatch = value.match(/https?:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i)
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`
  }

  const driveOpenMatch = value.match(/https?:\/\/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([A-Za-z0-9_-]+)/i)
  if (driveOpenMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveOpenMatch[1]}`
  }

  return value
}

/**
 * Returns true when the image reference is a direct external URL, data URI,
 * or explicit image file extension (so ResponsivePicture renders a plain <img>
 * instead of appending -800.webp / -1600.avif).
 */
export function isDirectImageSrc(value) {
  const normalized = normalizeImageUrl(value)
  if (!normalized) return false
  if (/^(https?:|data:|blob:)/i.test(normalized)) return true
  return DIRECT_EXT_RE.test(normalized)
}
