<template>
  <footer
    id="closing"
    ref="rootEl"
    class="relative flex min-h-[88vh] items-center justify-center overflow-hidden bg-brown-charcoal pb-28 pt-24 text-center text-ivory"
  >
    <div data-closing-bg class="absolute inset-0 will-change-transform">
      <ResponsivePicture
        :base="weddingConfig.media.closingImageBase"
        :alt="`${weddingConfig.couple.displayTitle} Closing Portrait`"
        sizes="100vw"
        img-class="h-full w-full object-cover object-[center_28%] opacity-50"
      />
      <div
        class="absolute inset-0 bg-gradient-to-t from-brown-charcoal via-brown-charcoal/55 to-brown-charcoal/75"
      />
      <div
        class="aurora-orb absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-champagne/15"
        aria-hidden="true"
      />
    </div>

    <div class="relative z-10 mx-auto max-w-3xl px-6 sm:px-10">
      <div data-closing-reveal class="mb-6">
        <MonogramCrest size="md" />
      </div>

      <p
        data-closing-reveal
        class="text-[11px] font-medium uppercase tracking-[0.34em] text-champagne-light"
      >
        With Love &amp; Gratitude
      </p>

      <h2
        data-closing-reveal
        class="mt-4 font-serif text-4xl font-normal leading-tight text-ivory sm:text-6xl"
      >
        Terima Kasih
      </h2>

      <p data-closing-reveal class="mt-5 text-sm leading-relaxed text-cream/85 sm:text-base">
        {{ weddingConfig.wedding.closingMessage }}
      </p>

      <div data-closing-line class="mx-auto my-8 h-px w-36 gold-hairline" />

      <p data-closing-reveal class="font-script text-5xl text-champagne-light sm:text-6xl">
        {{ weddingConfig.couple.displayTitle }}
      </p>

      <p data-closing-reveal class="mt-3 text-xs tracking-wide text-cream/75">
        {{ weddingConfig.wedding.familiesSignature }}
      </p>

      <p
        data-closing-reveal
        class="mt-6 inline-block rounded-full border border-champagne/40 bg-brown-charcoal/60 px-5 py-1.5 text-xs tracking-[0.22em] text-champagne-light"
      >
        {{ weddingConfig.wedding.hashtag }}
      </p>

      <div data-closing-reveal class="mt-10">
        <button
          type="button"
          class="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-cream/75 transition-colors hover:text-champagne-light"
          @click="scrollTo('#hero')"
        >
          <ArrowUp class="animate-float-gentle h-4 w-4" />
          <span>Kembali ke Atas</span>
        </button>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowUp } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateClosingAperture } from '@/animations/choreographies'
import { useLenis } from '@/composables/useLenis'
import ResponsivePicture from '@/components/ui/ResponsivePicture.vue'
import MonogramCrest from '@/components/ui/MonogramCrest.vue'

const rootEl = ref(null)
let ctx = null
const { scrollTo } = useLenis()

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateClosingAperture(rootEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
