import { ref } from 'vue'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { weddingConfig } from '@/config/wedding'

let lenisInstance = null
let tickerCallback = null
const isScrollLocked = ref(true)

export function useLenis() {
  const initLenis = (reducedMotion = false) => {
    if (typeof window === 'undefined') return null
    if (lenisInstance) return lenisInstance
    if (reducedMotion || !weddingConfig.animations.enableSmoothScroll) {
      return null
    }

    gsap.registerPlugin(ScrollTrigger)

    lenisInstance = new Lenis({
      duration: 1.18,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    })

    lenisInstance.on('scroll', ScrollTrigger.update)

    tickerCallback = (time) => {
      lenisInstance?.raf(time * 1000)
    }
    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(0)

    if (isScrollLocked.value) {
      lenisInstance.stop()
    }

    return lenisInstance
  }

  const lockScroll = () => {
    isScrollLocked.value = true
    if (typeof document !== 'undefined') {
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
    }
    lenisInstance?.stop()
  }

  const unlockScroll = () => {
    isScrollLocked.value = false
    if (typeof document !== 'undefined') {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }
    lenisInstance?.start()
  }

  const scrollTo = (target, options = {}) => {
    if (typeof window === 'undefined') return
    if (lenisInstance && !isScrollLocked.value) {
      lenisInstance.scrollTo(target, {
        offset: -24,
        duration: 1.25,
        ...options
      })
      return
    }

    if (typeof target === 'string') {
      const el = document.querySelector(target)
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' })
    }
  }

  const destroyLenis = () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback)
      tickerCallback = null
    }
    lenisInstance?.destroy()
    lenisInstance = null
    if (typeof document !== 'undefined') {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }
  }

  return {
    isScrollLocked,
    initLenis,
    lockScroll,
    unlockScroll,
    scrollTo,
    destroyLenis
  }
}
