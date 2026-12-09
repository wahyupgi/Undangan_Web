<template>
  <div ref="rootEl" class="mx-auto flex items-center justify-center py-2">
    <svg
      ref="svgEl"
      class="h-8 w-56 text-champagne sm:w-72"
      viewBox="0 0 420 48"
      fill="none"
      aria-hidden="true"
    >
      <line x1="12" y1="24" x2="156" y2="24" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.65" />
      <line x1="264" y1="24" x2="408" y2="24" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.65" />
      <path d="M172 24C182 14 196 14 210 24C196 34 182 34 172 24Z" stroke="currentColor" stroke-width="1.2" />
      <path d="M248 24C238 14 224 14 210 24C224 34 238 34 248 24Z" stroke="currentColor" stroke-width="1.2" />
      <path d="M210 7C217 14 217 19 210 24C203 19 203 14 210 7Z" stroke="currentColor" stroke-width="1.1" />
      <path d="M210 41C217 34 217 29 210 24C203 29 203 34 210 41Z" stroke="currentColor" stroke-width="1.1" />
      <circle cx="210" cy="24" r="2.5" fill="currentColor" />
    </svg>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateSvgDraw } from '@/animations/choreographies'

const rootEl = ref(null)
const svgEl = ref(null)
let ctx = null

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateSvgDraw(svgEl.value, rootEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
