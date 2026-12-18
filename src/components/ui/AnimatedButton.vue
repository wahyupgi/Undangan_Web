<template>
  <component
    :is="href ? 'a' : 'button'"
    :href="href || undefined"
    :target="href && external ? '_blank' : undefined"
    :rel="href && external ? 'noopener noreferrer' : undefined"
    :type="href ? undefined : type"
    :disabled="disabled || loading"
    :style="magneticStyle"
    class="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    :class="[variantClasses, pulse ? 'animate-cta-glow' : '']"
    @mousemove="onMagneticMove"
    @mouseleave="onMagneticLeave"
  >
    <span
      class="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
    />
    <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
    <slot />
  </component>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Loader2 } from 'lucide-vue-next'

const props = defineProps({
  variant: {
    type: String,
    default: 'primary' // 'primary' | 'outline' | 'dark' | 'ghost'
  },
  type: {
    type: String,
    default: 'button'
  },
  href: {
    type: String,
    default: ''
  },
  external: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  pulse: {
    type: Boolean,
    default: false
  }
})

const offset = ref({ x: 0, y: 0 })

const magneticStyle = computed(() => {
  if (offset.value.x === 0 && offset.value.y === 0) return undefined
  return {
    transform: `translate3d(${offset.value.x}px, ${offset.value.y}px, 0)`
  }
})

const onMagneticMove = (e) => {
  if (props.disabled || props.loading) return
  if (typeof window === 'undefined' || e.pointerType === 'touch') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  const rect = e.currentTarget?.getBoundingClientRect?.()
  if (!rect || !rect.width || !rect.height) return

  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  offset.value = {
    x: Math.max(-6, Math.min(6, nx * 12)),
    y: Math.max(-4, Math.min(4, ny * 8))
  }
}

const onMagneticLeave = () => {
  offset.value = { x: 0, y: 0 }
}

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'outline':
      return 'border border-champagne/70 text-brown-espresso hover:bg-champagne hover:text-brown-charcoal'
    case 'dark':
      return 'bg-brown-espresso text-ivory hover:bg-brown-charcoal shadow-editorial'
    case 'ghost':
      return 'border border-ivory/40 bg-ivory/10 text-ivory backdrop-blur-md hover:bg-ivory/20'
    default:
      return 'bg-champagne text-brown-charcoal hover:bg-champagne-light shadow-glow'
  }
})
</script>
