<template>
  <div class="inline-flex flex-col items-center">
    <div
      class="relative flex items-center justify-center rounded-full border border-champagne/45"
      :class="sizeClasses"
    >
      <div class="absolute inset-1.5 rounded-full border border-dashed border-champagne/35" />
      <span class="font-serif tracking-wider" :class="textClasses">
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
