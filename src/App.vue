<template>
  <div class="relative min-h-screen bg-ivory text-brown-espresso">
    <!-- Toast Notification -->
    <ToastNotification />

    <!-- Hidden Online Admin Mode (#admin) -->
    <AdminPortal v-if="isAdminRoute" />

    <!-- Public Wedding Invitation Only -->
    <template v-else>
      <FilmGrainOverlay />
      <LuxuryCursor />
      <AmbientPetals />

      <OpeningCover
        :visible="!isOpened"
        :display-name="displayName"
        :is-verified="isVerified"
        :max-guests="maxGuests"
        :is-loading-guest="isLoadingGuest"
        @opened="handleInvitationOpened"
      />

      <template v-if="isOpened">
        <ScrollProgressBar />
        <MusicController />
        <FloatingNav />
      </template>

      <main :aria-hidden="!isOpened">
        <HeroSection :opened="isOpened" />
        <EditorialMarquee />
        <QuoteSection />
        <CoupleSection />
        <CountdownSection />
        <EventSection />
        <LoveStorySection />
        <GallerySection />
        <VideoSection v-if="weddingConfig.features.enableVideo" />
        <RsvpSection v-if="weddingConfig.features.enableRsvp" />
        <WishesSection v-if="weddingConfig.features.enableWishes" />
        <GiftSection v-if="weddingConfig.features.enableGift" />
        <ClosingSection />
      </main>
    </template>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent, nextTick, onMounted, onUnmounted } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { weddingConfig } from '@/config/wedding'
import { weddingApi, isApiConfigured } from '@/services/api'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { useLenis } from '@/composables/useLenis'
import { useAudio } from '@/composables/useAudio'
import { useGuestContext } from '@/composables/useGuestContext'
import { useWeddingConfig } from '@/composables/useWeddingConfig'

import ToastNotification from '@/components/ui/ToastNotification.vue'
import FilmGrainOverlay from '@/components/ambient/FilmGrainOverlay.vue'
import LuxuryCursor from '@/components/ambient/LuxuryCursor.vue'
import AmbientPetals from '@/components/ambient/AmbientPetals.vue'
import EditorialMarquee from '@/components/ui/EditorialMarquee.vue'
import MusicController from '@/components/layout/MusicController.vue'
import FloatingNav from '@/components/layout/FloatingNav.vue'
import ScrollProgressBar from '@/components/layout/ScrollProgressBar.vue'

import OpeningCover from '@/components/sections/OpeningCover.vue'
import HeroSection from '@/components/sections/HeroSection.vue'
import QuoteSection from '@/components/sections/QuoteSection.vue'
import CoupleSection from '@/components/sections/CoupleSection.vue'
import CountdownSection from '@/components/sections/CountdownSection.vue'
import EventSection from '@/components/sections/EventSection.vue'
import LoveStorySection from '@/components/sections/LoveStorySection.vue'
import GallerySection from '@/components/sections/GallerySection.vue'
import VideoSection from '@/components/sections/VideoSection.vue'
import RsvpSection from '@/components/sections/RsvpSection.vue'
import WishesSection from '@/components/sections/WishesSection.vue'
import GiftSection from '@/components/sections/GiftSection.vue'
import ClosingSection from '@/components/sections/ClosingSection.vue'

const AdminPortal = defineAsyncComponent(() => import('@/components/admin/AdminPortal.vue'))

const isAdminRoute = ref(
  typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#admin'
)
const isOpened = ref(false)
let refreshTimerId = null

const { prefersReducedMotion } = useReducedMotion()
const { initLenis, lockScroll, unlockScroll, destroyLenis } = useLenis()
const { initAndPlay, destroyAudio } = useAudio()
const { displayName, token, isVerified, maxGuests, isLoadingGuest, initFromUrl } =
  useGuestContext()
const { loadRemoteConfig } = useWeddingConfig()

const handleInvitationOpened = async () => {
  isOpened.value = true
  unlockScroll()
  initAndPlay()

  await nextTick()
  ScrollTrigger.refresh()

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('wedding:celebrate'))
    refreshTimerId = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 350)
  }

  if (isApiConfigured()) {
    weddingApi.recordVisit({
      token: token.value || '',
      guest_label: displayName.value
    })
  }
}

const handleResize = () => {
  if (!isAdminRoute.value) {
    ScrollTrigger.refresh()
  }
}

const syncAdminHash = () => {
  const adminActive = window.location.hash.toLowerCase() === '#admin'
  isAdminRoute.value = adminActive
  if (adminActive) {
    unlockScroll()
    destroyLenis()
  } else if (!isOpened.value) {
    lockScroll()
    initLenis(prefersReducedMotion.value)
  }
}

onMounted(() => {
  window.addEventListener('hashchange', syncAdminHash)
  window.addEventListener('resize', handleResize, { passive: true })

  loadRemoteConfig()

  if (isAdminRoute.value) {
    unlockScroll()
  } else {
    lockScroll()
    initLenis(prefersReducedMotion.value)
    initFromUrl()
  }
})

onUnmounted(() => {
  if (refreshTimerId) {
    window.clearTimeout(refreshTimerId)
    refreshTimerId = null
  }
  window.removeEventListener('hashchange', syncAdminHash)
  window.removeEventListener('resize', handleResize)
  destroyLenis()
  destroyAudio()
})
</script>
