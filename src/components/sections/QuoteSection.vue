<template>
  <section id="quote" ref="rootEl" class="relative overflow-hidden bg-ivory py-24 sm:py-32">
    <span
      data-quote-watermark
      aria-hidden="true"
      class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-serif text-[16rem] leading-none text-champagne/[0.08] sm:text-[22rem]"
    >
      “
    </span>
    <div class="relative z-10 mx-auto max-w-4xl px-6 text-center">
      <FloralDivider />

      <p
        data-quote-fade
        class="mt-6 text-[11px] font-medium uppercase tracking-[0.34em] text-champagne-dark"
      >
        {{ weddingConfig.wedding.sacredQuote.badge }}
      </p>

      <!-- Word-by-word masked reveal -->
      <blockquote
        ref="quoteEl"
        class="mt-7 font-serif text-2xl font-normal italic leading-[1.5] text-brown-espresso sm:text-4xl lg:text-[2.6rem]"
      >
        <span
          v-for="(word, idx) in words"
          :key="idx"
          class="reveal-mask mr-[0.26em]"
        >
          <span data-word class="reveal-mask-inner">{{ word }}</span>
        </span>
      </blockquote>

      <p
        data-quote-fade
        class="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-brown-soft sm:text-base"
      >
        {{ weddingConfig.wedding.sacredQuote.reflection }}
      </p>

      <div class="mt-10 flex justify-center">
        <div
          data-quote-thread
          class="h-12 w-px bg-gradient-to-b from-champagne to-transparent"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { weddingConfig } from '@/config/wedding'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateWordReveal } from '@/animations/choreographies'
import FloralDivider from '@/components/ui/FloralDivider.vue'

const rootEl = ref(null)
const quoteEl = ref(null)
let ctx = null

const words = computed(() => {
  return `“${weddingConfig.wedding.sacredQuote.text}”`.split(/\s+/)
})

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateWordReveal(quoteEl.value, rootEl.value, rootEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
