<template>
  <section id="story" ref="rootEl" class="relative overflow-hidden bg-cream/45 py-24 sm:py-32">
    <div class="mx-auto max-w-6xl px-6 sm:px-10">
      <SectionHeading
        eyebrow="Our Journey"
        title="Kisah Perjalanan Cinta"
        subtitle="Setiap pertemuan, tawa, dan doa membawa kami ke titik terindah dalam hidup."
      />

      <div ref="timelineEl" class="relative mt-20">
        <!-- Scrubbed Golden Vertical SVG Line (Desktop Center / Mobile Left) -->
        <svg
          class="pointer-events-none absolute left-4 top-0 h-full w-4 md:left-1/2 md:-translate-x-1/2"
          viewBox="0 0 16 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="8" y1="0" x2="8" y2="1000" stroke="rgba(201,168,106,0.22)" stroke-width="2" />
          <path
            data-story-line
            d="M8 0 L8 1000"
            stroke="#C9A86A"
            stroke-width="2.2"
            stroke-linecap="round"
          />
        </svg>

        <!-- Luminous Golden Traveler Orb synced to SVG line progress -->
        <span
          data-story-orb
          aria-hidden="true"
          class="pointer-events-none absolute left-4 top-0 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne-light opacity-0 shadow-[0_0_16px_rgba(201,168,106,0.95)] md:left-1/2"
        />

        <div class="space-y-16 sm:space-y-24">
          <article
            v-for="(item, idx) in weddingConfig.loveStory"
            :key="item.chapter"
            data-story-chapter
            class="relative grid items-center gap-8 pl-12 md:grid-cols-2 md:gap-14 md:pl-0"
          >
            <!-- Timeline Node -->
            <span
              data-story-node
              class="absolute left-2 top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-champagne bg-ivory shadow-sm md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
            >
              <span
                class="story-node-halo pointer-events-none absolute inset-0 rounded-full border border-champagne/60"
                aria-hidden="true"
              />
              <span class="h-2 w-2 rounded-full bg-champagne" />
            </span>

            <!-- Story Photo -->
            <div :class="idx % 2 === 1 ? 'md:order-2 md:pl-10' : 'md:pr-10'">
              <div
                data-story-photo
                class="group relative mx-auto aspect-[3/4] max-w-md overflow-hidden rounded-2xl border border-champagne/30 bg-sand shadow-editorial"
              >
                <div data-parallax-img class="h-full w-full">
                  <ResponsivePicture
                    :base="item.imageBase"
                    :alt="item.alt"
                    sizes="(max-width: 768px) 100vw, 40vw"
                    img-class="h-full w-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div data-curtain-sheen class="curtain-sheen" aria-hidden="true" />
                <span
                  class="absolute left-4 top-4 rounded-full bg-brown-charcoal/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-champagne-light backdrop-blur-sm"
                >
                  Chapter {{ item.chapter }}
                </span>
              </div>
            </div>

            <!-- Story Text -->
            <div
              data-story-text
              :class="idx % 2 === 1 ? 'md:order-1 md:pr-10 md:text-right' : 'md:pl-10'"
            >
              <p class="text-[11px] font-medium uppercase tracking-[0.28em] text-champagne-dark">
                {{ item.year }} · {{ item.location }}
              </p>
              <h3 class="mt-2 font-serif text-3xl font-medium text-brown-espresso sm:text-4xl">
                {{ item.title }}
              </h3>
              <p class="mt-4 text-sm leading-relaxed text-brown-soft sm:text-base">
                {{ item.text }}
              </p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { weddingConfig } from '@/config/wedding'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateStoryTimeline } from '@/animations/choreographies'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ResponsivePicture from '@/components/ui/ResponsivePicture.vue'

const rootEl = ref(null)
const timelineEl = ref(null)
let ctx = null

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateStoryTimeline(timelineEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
