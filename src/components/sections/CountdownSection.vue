<template>
  <section id="countdown" ref="rootEl" class="relative overflow-hidden bg-brown-charcoal py-24 text-ivory sm:py-28">
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,168,106,0.16),transparent_65%)]"
    />
    <div
      class="aurora-orb absolute left-1/2 top-1/4 h-72 w-72 -translate-x-1/2 rounded-full bg-champagne/15"
      aria-hidden="true"
    />

    <div class="relative z-10 mx-auto max-w-5xl px-6 text-center sm:px-10">
      <SectionHeading
        eyebrow="Counting The Moments"
        title="Menuju Hari Bahagia"
        :subtitle="`${weddingConfig.wedding.displayDate} · Zona Waktu ${weddingConfig.wedding.timezone} (WIB)`"
        :light="true"
      />

      <div ref="cardsWrapEl" class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        <div
          v-for="item in timeUnits"
          :key="item.label"
          data-flip-card
          class="spotlight-card tilt-card rounded-2xl border border-champagne/30 bg-ivory/5 px-4 py-7 backdrop-blur-md transition-colors duration-300 hover:border-champagne/55 sm:py-9"
          @mousemove="onCardMove"
          @mouseleave="onTiltLeave"
        >
          <p class="font-serif text-5xl font-medium tracking-tight text-champagne-light sm:text-6xl">
            <Transition name="digit-flip" mode="out-in">
              <span :key="item.value" class="inline-block">{{ item.value }}</span>
            </Transition>
          </p>
          <p class="mt-2 text-[11px] uppercase tracking-[0.28em] text-cream/75">
            {{ item.label }}
          </p>
        </div>
      </div>

      <p v-if="remaining.isExpired" class="mt-6 font-serif text-xl italic text-champagne-light">
        Hari bahagia kami telah tiba. Terima kasih telah merayakan bersama kami!
      </p>

      <div ref="ctaWrapEl" class="mt-10 flex flex-wrap items-center justify-center gap-4">
        <AnimatedButton :href="googleCalendarUrl" :external="true" variant="primary">
          <CalendarPlus class="h-4 w-4" />
          <span>Simpan ke Google Calendar</span>
        </AnimatedButton>

        <AnimatedButton variant="ghost" @click="handleDownloadIcs">
          <Download class="h-4 w-4" />
          <span>Unduh Kalender (.ics)</span>
        </AnimatedButton>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { CalendarPlus, Download } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { useCountdown } from '@/composables/useCountdown'
import { buildGoogleCalendarUrl, downloadIcsFile } from '@/utils/calendar'
import { padTwo } from '@/utils/formatters'
import { useToast } from '@/composables/useToast'
import { useSpotlight } from '@/composables/useSpotlight'
import { useTilt3D } from '@/composables/useTilt3D'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateFlipCountdown } from '@/animations/choreographies'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const rootEl = ref(null)
const cardsWrapEl = ref(null)
const ctaWrapEl = ref(null)
let ctx = null

const { remaining } = useCountdown(() => weddingConfig.wedding.dateIso)
const { showToast } = useToast()
const { onSpotlightMove } = useSpotlight()
const { onTiltMove, onTiltLeave } = useTilt3D({ maxTilt: 8, scale: 1.02 })

const onCardMove = (e) => {
  onSpotlightMove(e)
  onTiltMove(e)
}

const timeUnits = computed(() => [
  { label: 'Hari', value: padTwo(remaining.value.days) },
  { label: 'Jam', value: padTwo(remaining.value.hours) },
  { label: 'Menit', value: padTwo(remaining.value.minutes) },
  { label: 'Detik', value: padTwo(remaining.value.seconds) }
])

const googleCalendarUrl = computed(() => {
  const events = weddingConfig.events || []
  const first = events[0]
  const last = events[events.length - 1]
  if (!first) return '#'
  return buildGoogleCalendarUrl({
    title: `The Wedding of ${weddingConfig.couple.displayTitle}`,
    startIso: first.startIso,
    endIso: last?.endIso || first.endIso,
    location: `${first.venue}, ${first.address}`,
    details: weddingConfig.wedding.heroQuote
  })
})

const handleDownloadIcs = () => {
  const safeSlug = weddingConfig.couple.displayTitle
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  downloadIcsFile(
    weddingConfig.events,
    `${safeSlug || 'Wedding'}-Invitation.ics`,
    `The Wedding of ${weddingConfig.couple.displayTitle}`
  )
  showToast('File kalender (.ics) berhasil diunduh.', 'success')
}

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    const cards = cardsWrapEl.value?.querySelectorAll('[data-flip-card]')
    animateFlipCountdown(cards, rootEl.value, ctaWrapEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
