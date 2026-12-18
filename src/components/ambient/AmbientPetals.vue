<template>
  <canvas
    v-if="enabled"
    ref="canvasEl"
    class="pointer-events-none fixed inset-0 z-[55]"
    aria-hidden="true"
  />
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { PetalsEngine } from '@/animations/petalsEngine'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { weddingConfig } from '@/config/wedding'

const canvasEl = ref(null)
let engine = null
const { prefersReducedMotion, isMobile, isLowEndDevice } = useReducedMotion()

const enabled = computed(() => {
  return weddingConfig.features.enablePetals && !prefersReducedMotion.value
})

const particleCount = computed(() => {
  if (prefersReducedMotion.value) return 0
  if (isLowEndDevice.value) return isMobile.value ? 4 : 8
  return isMobile.value
    ? weddingConfig.animations.petalCountMobile
    : weddingConfig.animations.petalCountDesktop
})

const bootEngine = () => {
  engine?.destroy()
  engine = null
  if (!enabled.value || !canvasEl.value || particleCount.value === 0) return
  engine = new PetalsEngine(canvasEl.value, { count: particleCount.value })
  engine.start()
}

onMounted(bootEngine)
watch([enabled, particleCount], bootEngine)
onUnmounted(() => {
  engine?.destroy()
  engine = null
})
</script>
