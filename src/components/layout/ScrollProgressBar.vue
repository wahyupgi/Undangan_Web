<template>
  <div
    class="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2.5px] bg-brown-charcoal/10"
    aria-hidden="true"
  >
    <div
      class="h-full w-full origin-left bg-gradient-to-r from-champagne-dark via-champagne to-champagne-light shadow-[0_0_12px_rgba(201,168,106,0.75)] transition-transform duration-100 ease-out"
      :style="{ transform: `scaleX(${progress})` }"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const progress = ref(0)
let rafId = null

const computeProgress = () => {
  rafId = null
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  if (docHeight <= 0) {
    progress.value = 0
    return
  }
  const ratio = window.scrollY / docHeight
  progress.value = Math.max(0, Math.min(1, ratio))
}

const scheduleUpdate = () => {
  if (rafId !== null) return
  rafId = requestAnimationFrame(computeProgress)
}

onMounted(() => {
  computeProgress()
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', scheduleUpdate, { passive: true })
})

onUnmounted(() => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  window.removeEventListener('scroll', scheduleUpdate)
  window.removeEventListener('resize', scheduleUpdate)
})
</script>
