<template>
  <div v-if="enabled" class="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
    <!-- Outer trailing champagne ring -->
    <div
      ref="ringEl"
      class="fixed left-0 top-0 -ml-4 -mt-4 h-8 w-8 rounded-full border border-champagne/75 opacity-0 transition-[background-color,border-color] duration-300"
      :class="isHovering ? 'border-champagne-light bg-champagne/15' : 'bg-transparent'"
    />

    <!-- Inner luminous pinpoint glint -->
    <div
      ref="dotEl"
      class="fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-champagne-light opacity-0 shadow-[0_0_10px_rgba(226,204,160,0.95)]"
    />

    <!-- Click golden ripples -->
    <span
      v-for="ripple in ripples"
      :key="ripple.id"
      class="cursor-ripple fixed h-8 w-8 rounded-full border border-champagne-light/80"
      :style="{ left: `${ripple.x}px`, top: `${ripple.y}px` }"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { gsap } from '@/animations/gsapSetup'

const enabled = ref(false)
const isHovering = ref(false)
const ringEl = ref(null)
const dotEl = ref(null)
const ripples = ref([])

let ringXTo = null
let ringYTo = null
let dotXTo = null
let dotYTo = null
let visible = false
let rippleIdCounter = 0
const cleanupTimers = new Set()

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, textarea, select'

const handleMouseMove = (e) => {
  if (!ringEl.value || !dotEl.value) return
  if (!visible) {
    visible = true
    gsap.set([ringEl.value, dotEl.value], { opacity: 1 })
  }
  ringXTo?.(e.clientX)
  ringYTo?.(e.clientY)
  dotXTo?.(e.clientX)
  dotYTo?.(e.clientY)

  const target = e.target
  const interactive = Boolean(target?.closest?.(INTERACTIVE_SELECTOR))
  if (interactive !== isHovering.value) {
    isHovering.value = interactive
    gsap.to(ringEl.value, {
      scale: interactive ? 1.75 : 1,
      duration: 0.28,
      ease: 'power2.out'
    })
  }
}

const handleMouseDown = (e) => {
  const id = ++rippleIdCounter
  ripples.value.push({ id, x: e.clientX, y: e.clientY })
  const timer = window.setTimeout(() => {
    ripples.value = ripples.value.filter((r) => r.id !== id)
    cleanupTimers.delete(timer)
  }, 680)
  cleanupTimers.add(timer)
}

const handleMouseLeave = () => {
  visible = false
  if (ringEl.value && dotEl.value) {
    gsap.to([ringEl.value, dotEl.value], { opacity: 0, duration: 0.2 })
  }
}

onMounted(() => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  const finePointer = window.matchMedia('(pointer: fine)').matches
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!finePointer || reducedMotion) return

  enabled.value = true

  requestAnimationFrame(() => {
    if (!ringEl.value || !dotEl.value) return
    ringXTo = gsap.quickTo(ringEl.value, 'x', { duration: 0.35, ease: 'power3.out' })
    ringYTo = gsap.quickTo(ringEl.value, 'y', { duration: 0.35, ease: 'power3.out' })
    dotXTo = gsap.quickTo(dotEl.value, 'x', { duration: 0.1, ease: 'power2.out' })
    dotYTo = gsap.quickTo(dotEl.value, 'y', { duration: 0.1, ease: 'power2.out' })

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mousedown', handleMouseDown, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)
  })
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mousedown', handleMouseDown)
    document.removeEventListener('mouseleave', handleMouseLeave)
  }
  cleanupTimers.forEach((id) => window.clearTimeout(id))
  cleanupTimers.clear()
})
</script>
