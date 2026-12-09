<template>
  <div :class="align === 'center' ? 'text-center mx-auto' : 'text-left'" class="max-w-2xl">
    <p
      v-if="eyebrow"
      class="mb-3 text-[11px] font-medium uppercase tracking-[0.32em]"
      :class="light ? 'text-champagne-light' : 'text-champagne-dark'"
    >
      {{ eyebrow }}
    </p>
    <h2
      class="font-serif text-4xl font-normal leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
      :class="light ? 'text-ivory' : 'text-brown-espresso'"
    >
      <slot name="title">{{ title }}</slot>
    </h2>
    <p
      v-if="subtitle"
      class="mt-4 text-sm leading-relaxed sm:text-base"
      :class="light ? 'text-cream/80' : 'text-brown-soft'"
    >
      {{ subtitle }}
    </p>
  </div>
</template>

<script setup>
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
</script>
