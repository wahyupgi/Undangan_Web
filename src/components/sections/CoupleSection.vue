<template>
  <section id="couple" ref="rootEl" class="relative overflow-hidden bg-cream/65 py-24 sm:py-32">
    <div class="mx-auto max-w-6xl px-6 sm:px-10">
      <SectionHeading
        eyebrow="The Bride &amp; Groom"
        title="Dua Hati yang Dipersatukan"
        subtitle="Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan pernikahan putra-putri kami tercinta."
      />

      <div class="mt-16 grid items-center gap-14 lg:grid-cols-11 lg:gap-8">
        <!-- Groom Card -->
        <article class="lg:col-span-5">
          <div
            ref="groomPhotoEl"
            class="arch-frame tilt-card group relative aspect-[3/4] overflow-hidden border border-champagne/30 bg-sand shadow-editorial"
            @mousemove="onTiltMove"
            @mouseleave="onTiltLeave"
          >
            <div data-parallax-img class="h-full w-full">
              <ResponsivePicture
                :base="groom.imageBase"
                :alt="groom.fullName"
                sizes="(max-width: 1024px) 100vw, 40vw"
                img-class="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div data-curtain-sheen class="curtain-sheen" aria-hidden="true" />
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-brown-charcoal/55 to-transparent"
            />
            <span
              class="absolute bottom-5 left-6 text-[10px] font-medium uppercase tracking-[0.28em] text-ivory/90"
            >
              The Groom · {{ groom.origin }}
            </span>
          </div>

          <div data-couple-info class="mt-7 text-center lg:text-left">
            <h3 class="font-serif text-3xl font-medium text-brown-espresso sm:text-4xl">
              {{ groom.fullName }}
            </h3>
            <p class="mt-2 text-xs uppercase tracking-[0.22em] text-champagne-dark">
              {{ groom.sonOf }}
            </p>
            <p class="mt-1 text-sm font-medium text-brown-warm">
              {{ groom.parents }}
            </p>
            <p
              v-if="groom.address"
              class="mt-1.5 inline-flex items-center justify-center gap-1.5 text-xs text-brown-soft lg:justify-start"
            >
              <MapPin class="h-3.5 w-3.5 shrink-0 text-champagne-dark" />
              <span>{{ groom.address }}</span>
            </p>
            <p class="mt-4 text-sm leading-relaxed text-brown-soft">
              {{ groom.bio }}
            </p>
            <a
              v-if="groom.instagram"
              :href="groom.instagramUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-5 inline-flex items-center gap-2 rounded-full border border-champagne/50 px-4 py-1.5 text-xs font-medium text-brown-espresso transition-colors hover:bg-champagne hover:text-brown-charcoal"
            >
              <Instagram class="h-3.5 w-3.5" />
              <span>@{{ groom.instagram }}</span>
            </a>
          </div>
        </article>

        <!-- Ornamental Ampersand Centerpiece -->
        <div data-couple-amp class="flex flex-col items-center justify-center lg:col-span-1">
          <div data-amp-line class="hidden h-24 w-px origin-bottom bg-champagne/40 lg:block" />
          <span
            data-amp-glyph
            class="animate-float-gentle text-gold-foil my-4 inline-block font-script text-7xl sm:text-8xl"
          >
            &amp;
          </span>
          <div data-amp-line class="hidden h-24 w-px origin-top bg-champagne/40 lg:block" />
        </div>

        <!-- Bride Card -->
        <article class="lg:col-span-5">
          <div
            ref="bridePhotoEl"
            class="arch-frame tilt-card group relative aspect-[3/4] overflow-hidden border border-champagne/30 bg-sand shadow-editorial"
            @mousemove="onTiltMove"
            @mouseleave="onTiltLeave"
          >
            <div data-parallax-img class="h-full w-full">
              <ResponsivePicture
                :base="bride.imageBase"
                :alt="bride.fullName"
                sizes="(max-width: 1024px) 100vw, 40vw"
                img-class="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div data-curtain-sheen class="curtain-sheen" aria-hidden="true" />
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-brown-charcoal/55 to-transparent"
            />
            <span
              class="absolute bottom-5 left-6 text-[10px] font-medium uppercase tracking-[0.28em] text-ivory/90"
            >
              The Bride · {{ bride.origin }}
            </span>
          </div>

          <div data-couple-info class="mt-7 text-center lg:text-left">
            <h3 class="font-serif text-3xl font-medium text-brown-espresso sm:text-4xl">
              {{ bride.fullName }}
            </h3>
            <p class="mt-2 text-xs uppercase tracking-[0.22em] text-champagne-dark">
              {{ bride.daughterOf }}
            </p>
            <p class="mt-1 text-sm font-medium text-brown-warm">
              {{ bride.parents }}
            </p>
            <p
              v-if="bride.address"
              class="mt-1.5 inline-flex items-center justify-center gap-1.5 text-xs text-brown-soft lg:justify-start"
            >
              <MapPin class="h-3.5 w-3.5 shrink-0 text-champagne-dark" />
              <span>{{ bride.address }}</span>
            </p>
            <p class="mt-4 text-sm leading-relaxed text-brown-soft">
              {{ bride.bio }}
            </p>
            <a
              v-if="bride.instagram"
              :href="bride.instagramUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-5 inline-flex items-center gap-2 rounded-full border border-champagne/50 px-4 py-1.5 text-xs font-medium text-brown-espresso transition-colors hover:bg-champagne hover:text-brown-charcoal"
            >
              <Instagram class="h-3.5 w-3.5" />
              <span>@{{ bride.instagram }}</span>
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Instagram, MapPin } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateCurtainImage, animateCoupleDetails } from '@/animations/choreographies'
import { useTilt3D } from '@/composables/useTilt3D'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ResponsivePicture from '@/components/ui/ResponsivePicture.vue'

const { onTiltMove, onTiltLeave } = useTilt3D({ maxTilt: 6, scale: 1.015 })

const bride = computed(() => weddingConfig.couple.bride)
const groom = computed(() => weddingConfig.couple.groom)
const rootEl = ref(null)
const bridePhotoEl = ref(null)
const groomPhotoEl = ref(null)
let ctx = null

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateCurtainImage(bridePhotoEl.value, 'left')
    animateCurtainImage(groomPhotoEl.value, 'right')
    animateCoupleDetails(rootEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
