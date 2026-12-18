/**
 * Lightweight mouse spotlight tracking composable for luxury cards.
 * Sets CSS custom properties (--spot-x, --spot-y) on hover.
 */
export function useSpotlight() {
  const onSpotlightMove = (event) => {
    if (typeof window === 'undefined') return
    if (event.pointerType === 'touch') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const el = event.currentTarget
    if (!el || typeof el.getBoundingClientRect !== 'function') return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  return {
    onSpotlightMove
  }
}
