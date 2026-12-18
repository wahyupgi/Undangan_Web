/**
 * Desktop 3D perspective tilt + specular glare + spotlight tracking composable.
 * Respects touch devices and prefers-reduced-motion.
 */
export function useTilt3D({ maxTilt = 7, scale = 1.015 } = {}) {
  const canTilt = (event) => {
    if (typeof window === 'undefined') return false
    if (event?.pointerType === 'touch') return false
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
    return true
  }

  const onTiltMove = (event) => {
    if (!canTilt(event)) return
    const el = event.currentTarget
    if (!el || typeof el.getBoundingClientRect !== 'function') return

    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const px = event.clientX - rect.left
    const py = event.clientY - rect.top
    const nx = (px / rect.width - 0.5) * 2
    const ny = (py / rect.height - 0.5) * 2

    const rotateY = (nx * maxTilt).toFixed(2)
    const rotateX = (-ny * maxTilt).toFixed(2)

    el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, 1)`
    el.style.setProperty('--glare-x', `${px}px`)
    el.style.setProperty('--glare-y', `${py}px`)
    el.style.setProperty('--glare-o', '1')
    el.style.setProperty('--spot-x', `${px}px`)
    el.style.setProperty('--spot-y', `${py}px`)
  }

  const onTiltLeave = (event) => {
    const el = event?.currentTarget
    if (!el) return
    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    el.style.setProperty('--glare-o', '0')
  }

  return {
    onTiltMove,
    onTiltLeave
  }
}
