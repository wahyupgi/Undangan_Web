<template>
  <section
    v-if="visible"
    ref="rootEl"
    class="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-brown-charcoal text-ivory"
    role="dialog"
    aria-modal="true"
    aria-label="Sampul Undangan Pernikahan"
    @mousemove="onCoverMove"
    @mouseleave="onCoverLeave"
  >
    <!-- Split Silk Curtains -->
    <div
      ref="leftCurtainEl"
      class="pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden bg-brown-charcoal"
    >
      <div class="absolute inset-0 w-[200%]">
        <ResponsivePicture
          :base="weddingConfig.media.coverImageBase"
          :alt="`${weddingConfig.couple.displayTitle} Wedding Cover`"
          sizes="100vw"
          :eager="true"
          img-class="h-full w-full object-cover object-[center_20%] opacity-55 scale-105"
        />
      </div>
      <div class="absolute inset-0 bg-gradient-to-r from-brown-charcoal/80 via-brown-charcoal/45 to-brown-charcoal/70" />
    </div>

    <div
      ref="rightCurtainEl"
      class="pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden bg-brown-charcoal"
    >
      <div class="absolute inset-0 -left-full w-[200%]">
        <ResponsivePicture
          :base="weddingConfig.media.coverImageBase"
          :alt="`${weddingConfig.couple.displayTitle} Wedding Cover`"
          sizes="100vw"
          :eager="true"
          img-class="h-full w-full object-cover object-[center_20%] opacity-55 scale-105"
        />
      </div>
      <div class="absolute inset-0 bg-gradient-to-l from-brown-charcoal/80 via-brown-charcoal/45 to-brown-charcoal/70" />
    </div>

    <!-- Ambient Radial Vignette, Volumetric Sunbeams & Aurora Glow -->
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,168,106,0.14)_0%,rgba(28,21,16,0.75)_72%)]"
    />
    <div
      class="light-beam light-beam-1 absolute -top-1/3 left-[10%] h-[160%] w-40"
      aria-hidden="true"
    />
    <div
      class="light-beam light-beam-2 absolute -top-1/4 right-[14%] h-[150%] w-32"
      aria-hidden="true"
    />
    <div
      class="aurora-orb absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-champagne/15"
      aria-hidden="true"
    />

    <!-- Illuminating Center Curtain Seam & Golden Bloom Flash -->
    <div
      ref="seamEl"
      class="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-champagne-light to-transparent opacity-0 shadow-[0_0_24px_rgba(226,204,160,0.9)]"
      aria-hidden="true"
    />
    <div
      ref="flashEl"
      class="pointer-events-none absolute left-1/2 top-1/2 z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(226,204,160,0.55)_0%,transparent_70%)] opacity-0"
      aria-hidden="true"
    />

    <!-- Editorial Cover Content -->
    <div
      ref="contentEl"
      class="relative z-10 mx-auto flex max-w-xl flex-col items-center px-6 py-10 text-center"
    >
      <div ref="sealEl" class="mb-6">
        <MonogramCrest size="lg" />
      </div>

      <p
        data-cover-typo
        class="text-[11px] font-medium uppercase tracking-[0.34em] text-champagne-light"
      >
        The Wedding Invitation
      </p>

      <h1
        data-cover-typo
        class="text-gold-foil mt-4 font-serif text-5xl font-normal tracking-tight sm:text-7xl"
      >
        {{ weddingConfig.couple.displayTitle }}
      </h1>

      <p
        data-cover-typo
        class="mt-3 text-xs uppercase tracking-[0.3em] text-cream/80 sm:text-sm"
      >
        {{ weddingConfig.wedding.displayDate }}
      </p>

      <div ref="hairlineEl" class="my-7 h-px w-40 gold-hairline" />

      <!-- Dynamic Guest Greeting -->
      <div
        ref="cardEl"
        class="luxury-border-glow w-full max-w-sm rounded-2xl border border-champagne/30 bg-brown-charcoal/55 px-6 py-5 backdrop-blur-md"
      >
        <p class="text-[10px] uppercase tracking-[0.28em] text-champagne-light">
          Kepada Yth. Bapak/Ibu/Saudara/i
        </p>
        <p class="mt-2 font-serif text-2xl font-medium text-ivory sm:text-3xl" data-testid="cover-guest-name">
          {{ displayName }}
        </p>
        <p
          v-if="isVerified"
          class="mt-2 inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-champagne/15 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-champagne-light"
        >
          <BadgeCheck class="h-3.5 w-3.5" />
          Undangan Personal · Kuota {{ maxGuests }} Tamu
        </p>
        <p v-else-if="isLoadingGuest" class="mt-2 text-xs text-cream/70">
          Memverifikasi undangan Anda...
        </p>
      </div>

      <div ref="buttonEl" class="mt-8">
        <AnimatedButton
          variant="primary"
          :pulse="true"
          class="px-9 py-4 shadow-glow"
          data-testid="open-invitation-btn"
          @click="handleOpen"
        >
          <MailOpen class="h-4 w-4" />
          <span>Buka Undangan</span>
        </AnimatedButton>
      </div>

      <p data-cover-typo class="mt-5 text-[11px] tracking-wide text-cream/60">
        Mohon maaf apabila terdapat kesalahan penulisan nama &amp; gelar
      </p>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { MailOpen, BadgeCheck } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { gsap, shouldAnimate } from '@/animations/gsapSetup'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateCoverEntrance, animateCoverOpen } from '@/animations/choreographies'
import ResponsivePicture from '@/components/ui/ResponsivePicture.vue'
import MonogramCrest from '@/components/ui/MonogramCrest.vue'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: true
  },
  displayName: {
    type: String,
    default: 'Tamu Undangan Terhormat'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  maxGuests: {
    type: Number,
    default: 2
  },
  isLoadingGuest: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['opened'])

const rootEl = ref(null)
const leftCurtainEl = ref(null)
const rightCurtainEl = ref(null)
const contentEl = ref(null)
const sealEl = ref(null)
const hairlineEl = ref(null)
const cardEl = ref(null)
const buttonEl = ref(null)
const seamEl = ref(null)
const flashEl = ref(null)
const isOpening = ref(false)
let ctx = null

const onCoverMove = (e) => {
  if (isOpening.value || !shouldAnimate() || e.pointerType === 'touch') return
  const rect = rootEl.value?.getBoundingClientRect?.()
  if (!rect || !rect.width || !rect.height) return
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  if (contentEl.value) {
    gsap.to(contentEl.value, {
      x: nx * 14,
      y: ny * 10,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: 'auto'
    })
  }
}

const onCoverLeave = () => {
  if (isOpening.value || !shouldAnimate() || !contentEl.value) return
  gsap.to(contentEl.value, { x: 0, y: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' })
}

onMounted(() => {
  if (!props.visible) return
  ctx = createGsapContext(rootEl, () => {
    animateCoverEntrance({
      rootEl: rootEl.value,
      sealEl: sealEl.value,
      contentEl: contentEl.value,
      hairlineEl: hairlineEl.value,
      cardEl: cardEl.value,
      buttonEl: buttonEl.value
    })
  })
})

onUnmounted(() => {
  ctx?.revert()
})

const handleOpen = () => {
  if (isOpening.value) return
  isOpening.value = true

  animateCoverOpen(
    {
      rootEl: rootEl.value,
      leftCurtainEl: leftCurtainEl.value,
      rightCurtainEl: rightCurtainEl.value,
      contentEl: contentEl.value,
      sealEl: sealEl.value,
      seamEl: seamEl.value,
      flashEl: flashEl.value
    },
    () => {
      emit('opened')
    }
  )
}
</script>
