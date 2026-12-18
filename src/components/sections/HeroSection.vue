<template>
  <section
    id="hero"
    ref="rootEl"
    class="relative flex min-h-screen items-end overflow-hidden bg-brown-charcoal text-ivory sm:items-center"
  >
    <!-- Fullscreen Parallax Background with Ken Burns -->
    <div data-hero-bg class="absolute inset-0 -top-12 -bottom-12 will-change-transform">
      <div class="h-full w-full" :class="{ 'ken-burns': enableKenBurns }">
        <ResponsivePicture
          :base="weddingConfig.media.heroImageBase"
          :alt="`${weddingConfig.couple.displayTitle} Editorial Portrait`"
          sizes="100vw"
          :eager="true"
          img-class="h-full w-full object-cover object-[center_22%]"
        />
      </div>
      <div
        class="absolute inset-0 bg-gradient-to-t from-brown-charcoal via-brown-charcoal/35 to-brown-charcoal/55"
      />
      <div
        data-hero-orb
        class="aurora-orb absolute right-[12%] top-[18%] h-72 w-72 rounded-full bg-champagne/20"
        aria-hidden="true"
      />
      <div
        class="light-beam light-beam-1 absolute -top-1/3 left-[18%] h-[165%] w-48"
        aria-hidden="true"
      />
      <div
        class="light-beam light-beam-2 absolute -top-1/4 right-[8%] h-[155%] w-36"
        aria-hidden="true"
      />
    </div>

    <!-- Editorial Foreground Content -->
    <div
      data-hero-content
      class="relative z-10 mx-auto w-full max-w-6xl px-6 pb-24 pt-32 sm:px-10 sm:py-28"
    >
      <div class="max-w-3xl">
        <p
          data-hero-reveal
          class="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.34em] text-champagne-light"
        >
          <span data-hero-line class="h-px w-8 bg-champagne-light/70" />
          {{ weddingConfig.wedding.heroSubtitle }}
        </p>

        <h2
          class="mt-5 font-serif text-6xl font-normal leading-[0.95] tracking-tight text-ivory sm:text-8xl lg:text-[7rem]"
        >
          <span class="inline-block">
            <span
              v-for="(ch, idx) in groomChars"
              :key="`g-${idx}`"
              class="reveal-mask"
            >
              <span data-hero-char class="reveal-mask-inner">{{ ch === ' ' ? '\u00A0' : ch }}</span>
            </span>
          </span>
          <span
            data-hero-amp
            class="text-gold-foil mx-2 inline-block font-script text-5xl sm:mx-3 sm:text-7xl lg:text-8xl"
          >
            &amp;
          </span>
          <span class="inline-block">
            <span
              v-for="(ch, idx) in brideChars"
              :key="`b-${idx}`"
              class="reveal-mask"
            >
              <span data-hero-char class="reveal-mask-inner">{{ ch === ' ' ? '\u00A0' : ch }}</span>
            </span>
          </span>
        </h2>

        <div
          data-hero-reveal
          class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs uppercase tracking-[0.26em] text-cream/90 sm:text-sm"
        >
          <span>{{ weddingConfig.wedding.displayDate }}</span>
          <span class="hidden h-1 w-1 rounded-full bg-champagne sm:inline-block" />
          <span>{{ weddingConfig.wedding.locationSummary }}</span>
        </div>

        <p
          data-hero-reveal
          class="mt-7 max-w-xl font-serif text-xl italic leading-relaxed text-cream/90 sm:text-2xl"
        >
          “{{ weddingConfig.wedding.heroQuote }}”
        </p>

        <div data-hero-reveal class="mt-10 flex items-center gap-4">
          <a
            href="#quote"
            class="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-champagne-light transition-colors hover:text-ivory"
            @click.prevent="scrollTo('#quote')"
          >
            <span
              class="flex h-10 w-10 items-center justify-center rounded-full border border-champagne/50 transition-transform duration-300 group-hover:translate-y-1"
            >
              <ArrowDown class="animate-float-gentle h-4 w-4" />
            </span>
            <span>Mulai Perjalanan</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Corner Botanical SVG Accent -->
    <img
      data-hero-floral
      src="/images/decorations/floral-corner.svg"
      alt=""
      aria-hidden="true"
      class="pointer-events-none absolute bottom-0 right-0 h-32 w-32 rotate-180 opacity-30 sm:h-48 sm:w-48"
    />
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ArrowDown } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateHeroParallax, animateHeroReveal } from '@/animations/choreographies'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { useLenis } from '@/composables/useLenis'
import ResponsivePicture from '@/components/ui/ResponsivePicture.vue'

const props = defineProps({
  opened: {
    type: Boolean,
    default: false
  }
})

const rootEl = ref(null)
let ctx = null
let revealCtx = null
const { prefersReducedMotion } = useReducedMotion()
const { scrollTo } = useLenis()

const groomChars = computed(() => Array.from(weddingConfig.couple.groom.shortName || ''))
const brideChars = computed(() => Array.from(weddingConfig.couple.bride.shortName || ''))

const enableKenBurns = computed(
  () => weddingConfig.animations.enableKenBurns && !prefersReducedMotion.value
)

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateHeroParallax(rootEl.value)
  })
})

watch(
  () => props.opened,
  (isNowOpen) => {
    if (isNowOpen) {
      revealCtx = createGsapContext(rootEl, () => {
        animateHeroReveal(rootEl.value)
      })
    }
  }
)

onUnmounted(() => {
  ctx?.revert()
  revealCtx?.revert()
})
</script>
