import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function shouldAnimate() {
  if (typeof window === 'undefined') return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function createGsapContext(scopeRef, setupFn) {
  if (typeof window === 'undefined') return null
  const target = scopeRef?.value || scopeRef
  if (!target) return null
  return gsap.context(setupFn, target)
}

export { gsap, ScrollTrigger }
