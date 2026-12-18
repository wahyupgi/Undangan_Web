<template>
  <div class="relative inline-flex flex-col items-center">
    <div
      class="pointer-events-none absolute inset-0 rounded-full bg-champagne/15 blur-xl"
      aria-hidden="true"
    />
    <div
      class="relative flex items-center justify-center rounded-full border border-champagne/50 bg-brown-charcoal/25 backdrop-blur-sm"
      :class="sizeClasses"
    >
      <!-- Outer slow orbital dashed ring -->
      <div
        class="animate-orbit-slow pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-champagne/40"
        aria-hidden="true"
      />
      <!-- Inner counter-rotating orbital ring with cardinal dots -->
      <div
        class="animate-orbit-reverse pointer-events-none absolute inset-3 rounded-full border border-champagne/20"
        aria-hidden="true"
      >
        <span class="absolute -top-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-champagne-light/85" />
        <span class="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-champagne-light/85" />
      </div>

      <span class="relative z-10 font-serif tracking-wider" :class="textClasses">
        {{ resolvedMonogram }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { weddingConfig } from '@/config/wedding'

const props = defineProps({
  monogram: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'md' // 'sm' | 'md' | 'lg'
  }
})

const resolvedMonogram = computed(() => props.monogram || weddingConfig.couple.monogram)

const sizeClasses = computed(() => {
  if (props.size === 'sm') return 'h-12 w-12'
  if (props.size === 'lg') return 'h-24 w-24'
  return 'h-16 w-16'
})

const textClasses = computed(() => {
  if (props.size === 'sm') return 'text-sm text-champagne'
  if (props.size === 'lg') return 'text-2xl text-champagne-light'
  return 'text-lg text-champagne'
})
</script>
