<template>
  <section id="event" ref="rootEl" class="relative bg-ivory py-24 sm:py-32">
    <div class="mx-auto max-w-6xl px-6 sm:px-10">
      <div class="grid gap-14 lg:grid-cols-12">
        <!-- Sticky Editorial Intro on Desktop -->
        <div class="lg:col-span-4">
          <div class="lg:sticky lg:top-28">
            <SectionHeading
              align="left"
              eyebrow="Wedding Schedule"
              title="Rangkaian Acara"
              subtitle="Dengan penuh kerendahan hati, kami mengundang Anda untuk menjadi saksi penyatuan janji suci kami."
            />
            <div
              ref="sidebarCardEl"
              class="mt-8 hidden rounded-2xl border border-champagne/30 bg-cream/70 p-6 lg:block"
            >
              <p class="text-[10px] font-medium uppercase tracking-[0.28em] text-champagne-dark">
                Catatan Kehadiran
              </p>
              <p class="mt-2 text-sm leading-relaxed text-brown-soft">
                Mohon hadir 20 menit sebelum acara dimulai agar prosesi sakral dapat berlangsung
                dengan khidmat.
              </p>
            </div>
          </div>
        </div>

        <!-- Architectural Arch Event Cards -->
        <div ref="cardsContainerEl" class="grid gap-8 sm:grid-cols-2 lg:col-span-8">
          <article
            v-for="ev in weddingConfig.events"
            :key="ev.id"
            data-arch-card
            class="arch-frame spotlight-card tilt-card flex flex-col justify-between border border-champagne/35 bg-cream/55 px-7 pb-9 pt-14 text-center shadow-editorial"
            @mousemove="onCardMove"
            @mouseleave="onTiltLeave"
          >
            <div>
              <span
                data-arch-icon
                class="inline-flex h-12 w-12 items-center justify-center rounded-full border border-champagne/50 bg-ivory text-champagne-dark"
              >
                <Sparkles class="h-5 w-5" />
              </span>

              <p class="mt-5 text-[10px] font-medium uppercase tracking-[0.3em] text-champagne-dark">
                {{ ev.category }}
              </p>
              <h3 class="mt-2 font-serif text-3xl font-medium text-brown-espresso sm:text-4xl">
                {{ ev.title }}
              </h3>

              <div data-arch-line class="mx-auto my-6 h-px w-20 bg-champagne/50" />

              <div class="space-y-3 text-sm text-brown-warm">
                <p class="flex items-center justify-center gap-2 font-medium">
                  <Calendar class="h-4 w-4 text-champagne-dark" />
                  <span>{{ ev.dateLabel }}</span>
                </p>
                <p class="flex items-center justify-center gap-2">
                  <Clock class="h-4 w-4 text-champagne-dark" />
                  <span>{{ ev.timeLabel }}</span>
                </p>
              </div>

              <div class="mt-6 rounded-2xl border border-champagne/25 bg-ivory/75 p-4">
                <p class="font-serif text-lg font-semibold text-brown-espresso">
                  {{ ev.venue }}
                </p>
                <p class="mt-1 text-xs leading-relaxed text-brown-soft">
                  {{ ev.address }}
                </p>
              </div>

              <p class="mt-4 text-xs leading-relaxed text-brown-soft">
                {{ ev.description }}
              </p>
              <p class="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-champagne-dark">
                Dress Code: {{ ev.dressCode }}
              </p>
            </div>

            <div class="mt-8">
              <AnimatedButton :href="ev.mapsUrl" :external="true" variant="outline" class="w-full">
                <MapPin class="h-4 w-4" />
                <span>Buka Google Maps</span>
              </AnimatedButton>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Calendar, Clock, MapPin, Sparkles } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateArchReveal } from '@/animations/choreographies'
import { useSpotlight } from '@/composables/useSpotlight'
import { useTilt3D } from '@/composables/useTilt3D'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const rootEl = ref(null)
const cardsContainerEl = ref(null)
const sidebarCardEl = ref(null)
let ctx = null
const { onSpotlightMove } = useSpotlight()
const { onTiltMove, onTiltLeave } = useTilt3D({ maxTilt: 5, scale: 1.012 })

const onCardMove = (e) => {
  onSpotlightMove(e)
  onTiltMove(e)
}

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    const cards = cardsContainerEl.value?.querySelectorAll('[data-arch-card]')
    animateArchReveal(cards, cardsContainerEl.value, sidebarCardEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
