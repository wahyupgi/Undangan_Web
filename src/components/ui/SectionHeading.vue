<template>
  <div
    ref="rootEl"
    :class="align === 'center' ? 'mx-auto text-center' : 'text-left'"
    class="max-w-2xl"
  >
    <p
      v-if="eyebrow"
      data-heading-eyebrow
      class="mb-3 inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em]"
      :class="[
        light ? 'text-champagne-light' : 'text-champagne-dark',
        align === 'center' ? 'justify-center' : 'justify-start'
      ]"
    >
      <span
        data-heading-line
        class="h-px w-6 origin-right bg-current opacity-60"
        aria-hidden="true"
      />
      <span>{{ eyebrow }}</span>
      <span
        v-if="align === 'center'"
        data-heading-line
        class="h-px w-6 origin-left bg-current opacity-60"
        aria-hidden="true"
      />
    </p>

    <h2
      data-heading-title
      class="font-serif text-4xl font-normal leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
      :class="light ? 'text-ivory' : 'text-brown-espresso'"
    >
      <slot name="title">{{ title }}</slot>
    </h2>

    <p
      v-if="subtitle"
      data-heading-subtitle
      class="mt-4 text-sm leading-relaxed sm:text-base"
      :class="light ? 'text-cream/80' : 'text-brown-soft'"
    >
      {{ subtitle }}
    </p>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateSectionHeading } from '@/animations/choreographies'

defineProps({
  eyebrow: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  align: {
    type: String,
    default: 'center'
  },
  light: {
    type: Boolean,
    default: false
  }
})

const rootEl = ref(null)
let ctx = null

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateSectionHeading(rootEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
