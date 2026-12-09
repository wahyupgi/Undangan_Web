export function formatIndonesianDate(isoString) {
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(d)
}

export function formatRelativeJakartaTime(isoString) {
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return 'Baru saja'
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000)
  if (diffSec < 0) return formatIndonesianDate(isoString)
  if (diffSec < 60) return 'Baru saja'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} menit lalu`
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return `${diffHours} jam lalu`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays} hari lalu`
  return formatIndonesianDate(isoString)
}

export function padTwo(num) {
  return String(Math.max(0, Number(num) || 0)).padStart(2, '0')
}
