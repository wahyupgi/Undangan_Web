<template>
  <section id="gallery" ref="rootEl" class="relative overflow-hidden bg-ivory py-24 sm:py-32">
    <div class="mx-auto max-w-6xl px-6 sm:px-10">
      <SectionHeading
        eyebrow="Editorial Moments"
        title="Galeri Kenangan"
        subtitle="Potret kisah yang terekam dalam cahaya keemasan — sentuh foto untuk menikmati tampilan layar penuh."
      />
    </div>

    <!-- Desktop Horizontal Scrubbed Showcase -->
    <div ref="horizontalWrapEl" class="mt-14 hidden overflow-hidden lg:block">
      <div ref="horizontalTrackEl" class="flex w-max items-center gap-8 px-12 py-4">
        <button
          v-for="(item, idx) in weddingConfig.gallery"
          :key="`h-${item.id}`"
          type="button"
          data-h-card
          class="group relative h-[460px] shrink-0 overflow-hidden rounded-2xl border border-champagne/30 bg-sand text-left shadow-editorial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          :class="item.aspect === 'wide' ? 'w-[620px]' : item.aspect === 'landscape' ? 'w-[500px]' : 'w-[340px]'"
          @click="openLightbox(idx)"
        >
          <div data-h-img class="h-full w-[112%] -ml-[6%]">
            <ResponsivePicture
              :base="item.imageBase"
              :alt="item.alt"
              sizes="45vw"
              img-class="h-full w-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div
            class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brown-charcoal/85 via-brown-charcoal/25 to-transparent p-6 text-ivory opacity-90 transition-opacity group-hover:opacity-100"
          >
            <p class="text-[10px] uppercase tracking-[0.26em] text-champagne-light">
              {{ item.title }}
            </p>
            <p class="mt-1 font-serif text-lg">{{ item.caption }}</p>
          </div>
          <span
            class="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-champagne-light/70 opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100"
            aria-hidden="true"
          />
          <span
            class="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-champagne-light/70 opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100"
            aria-hidden="true"
          />
          <span
            class="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-brown-charcoal/65 text-ivory opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
          >
            <Expand class="h-4 w-4" />
          </span>
        </button>
      </div>

      <!-- Horizontal Showcase Progress Rail -->
      <div class="mx-auto mt-5 max-w-6xl px-10">
        <div class="h-px w-full overflow-hidden bg-champagne/20">
          <div
            data-h-progress
            class="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-champagne-dark via-champagne to-champagne-light"
          />
        </div>
      </div>
    </div>

    <!-- Interactive Swiper Slider (Mobile / Tablet & Direct Swipe) -->
    <div class="mx-auto mt-12 max-w-6xl px-6 sm:px-10 lg:mt-20">
      <div class="mb-6 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <p class="text-xs uppercase tracking-[0.26em] text-champagne-dark">
            Curated Highlights
          </p>
          <span class="rounded-full border border-champagne/35 bg-cream/75 px-2.5 py-0.5 text-[10px] font-medium tabular-nums tracking-[0.18em] text-brown-espresso">
            {{ String(activeSlideIndex + 1).padStart(2, '0') }} / {{ String(weddingConfig.gallery.length).padStart(2, '0') }}
          </span>
        </div>
        <div class="flex items-center gap-2">
          <button
            ref="swiperPrevEl"
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/50 text-brown-espresso transition-colors hover:bg-champagne hover:text-brown-charcoal"
            aria-label="Slide sebelumnya"
          >
            <ChevronLeft class="h-4 w-4" />
          </button>
          <button
            ref="swiperNextEl"
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/50 text-brown-espresso transition-colors hover:bg-champagne hover:text-brown-charcoal"
            aria-label="Slide berikutnya"
          >
            <ChevronRight class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref="swiperEl" class="swiper editorial-swiper overflow-hidden rounded-2xl">
        <div class="swiper-wrapper">
          <div
            v-for="(item, idx) in weddingConfig.gallery"
            :key="`s-${item.id}`"
            class="swiper-slide"
          >
            <button
              type="button"
              class="group relative block aspect-[3/4] w-full overflow-hidden rounded-2xl border border-champagne/30 bg-sand text-left"
              @click="openLightbox(idx)"
            >
              <ResponsivePicture
                :base="item.imageBase"
                :alt="item.alt"
                sizes="(max-width: 768px) 92vw, 45vw"
                img-class="h-full w-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-105"
              />
              <div
                class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brown-charcoal/80 to-transparent p-5 text-ivory"
              >
                <p class="font-serif text-lg">{{ item.title }}</p>
                <p class="text-xs text-cream/80">{{ item.caption }}</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Masonry Editorial Grid -->
      <div class="mt-14 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        <button
          v-for="(item, idx) in weddingConfig.gallery"
          :key="`m-${item.id}`"
          type="button"
          data-masonry-item
          class="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-champagne/30 bg-sand text-left shadow-editorial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          @click="openLightbox(idx)"
        >
          <div class="relative overflow-hidden" :class="item.aspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-[4/3]'">
            <ResponsivePicture
              :base="item.imageBase"
              :alt="item.alt"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              img-class="h-full w-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-105"
            />
            <div data-curtain-sheen class="curtain-sheen" aria-hidden="true" />
          </div>
          <div
            class="flex items-center justify-between border-t border-champagne/20 bg-cream/80 px-4 py-3"
          >
            <div>
              <p class="font-serif text-base font-medium text-brown-espresso">{{ item.title }}</p>
              <p class="text-[11px] text-brown-soft">{{ item.caption }}</p>
            </div>
            <Expand class="h-4 w-4 text-champagne-dark opacity-70 transition-opacity group-hover:opacity-100" />
          </div>
        </button>
      </div>
    </div>

    <GalleryLightbox
      :open="lightboxOpen"
      :items="weddingConfig.gallery"
      :active-index="lightboxIndex"
      @close="lightboxOpen = false"
      @update:active-index="lightboxIndex = $event"
    />
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Swiper from 'swiper'
import { Navigation, A11y } from 'swiper/modules'
import 'swiper/css'
import { Expand, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateHorizontalShowcase, animateCurtainImage } from '@/animations/choreographies'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ResponsivePicture from '@/components/ui/ResponsivePicture.vue'
import GalleryLightbox from './GalleryLightbox.vue'

const rootEl = ref(null)
const horizontalWrapEl = ref(null)
const horizontalTrackEl = ref(null)
const swiperEl = ref(null)
const swiperPrevEl = ref(null)
const swiperNextEl = ref(null)

const lightboxOpen = ref(false)
const lightboxIndex = ref(0)
const activeSlideIndex = ref(0)

let swiperInstance = null
let gsapCtx = null
let matchMediaCtx = null

const openLightbox = (index) => {
  lightboxIndex.value = index
  lightboxOpen.value = true
}

onMounted(() => {
  if (swiperEl.value) {
    swiperInstance = new Swiper(swiperEl.value, {
      modules: [Navigation, A11y],
      slidesPerView: 1.15,
      spaceBetween: 16,
      grabCursor: true,
      navigation: {
        prevEl: swiperPrevEl.value,
        nextEl: swiperNextEl.value
      },
      breakpoints: {
        640: { slidesPerView: 2.1, spaceBetween: 20 },
        1024: { slidesPerView: 3, spaceBetween: 24 }
      },
      on: {
        slideChange: (swiper) => {
          activeSlideIndex.value = swiper.realIndex ?? swiper.activeIndex ?? 0
        }
      }
    })
  }

  gsapCtx = createGsapContext(rootEl, () => {
    const items = rootEl.value?.querySelectorAll('[data-masonry-item]') || []
    items.forEach((item, idx) => {
      animateCurtainImage(item, idx % 2 === 0 ? 'up' : 'left')
    })
  })

  matchMediaCtx = animateHorizontalShowcase(horizontalWrapEl.value, horizontalTrackEl.value)
})

onUnmounted(() => {
  swiperInstance?.destroy(true, true)
  swiperInstance = null
  matchMediaCtx?.revert?.()
  gsapCtx?.revert()
})
</script>
