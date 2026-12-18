<template>
  <section id="video" ref="rootEl" class="relative bg-brown-charcoal py-24 text-ivory sm:py-32">
    <div class="mx-auto max-w-5xl px-6 sm:px-10">
      <SectionHeading
        eyebrow="Motion Film"
        title="Prewedding Cinema"
        :subtitle="videoConfig.title"
        :light="true"
      />

      <div
        data-video-frame
        class="relative mt-12 overflow-hidden rounded-2xl border border-champagne/35 bg-black shadow-editorial"
      >
        <!-- Letterbox Top & Bottom Animated Bars -->
        <div
          data-letterbox-top
          class="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 origin-top bg-brown-charcoal sm:h-14"
        />
        <div
          data-letterbox-bottom
          class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 origin-bottom bg-brown-charcoal sm:h-14"
        />

        <!-- YouTube Mode (Optional via wedding.js) -->
        <div v-if="videoConfig.type === 'youtube' && videoConfig.youtubeId" class="aspect-video w-full">
          <iframe
            :src="`https://www.youtube-nocookie.com/embed/${videoConfig.youtubeId}?rel=0`"
            :title="videoConfig.title"
            class="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          />
        </div>

        <!-- Local MP4 Cinema Mode -->
        <div v-else class="relative aspect-video w-full">
          <video
            ref="videoEl"
            class="h-full w-full object-cover"
            :poster="normalizeImageUrl(videoConfig.poster)"
            controls
            playsinline
            preload="metadata"
            data-testid="prewedding-video"
            @play="handlePlay"
            @pause="handlePauseOrEnd"
            @ended="handlePauseOrEnd"
          >
            <source :src="videoConfig.src" type="video/mp4" />
            Browser Anda tidak mendukung pemutaran video HTML5.
          </video>

          <button
            v-if="!hasStarted"
            type="button"
            class="group absolute inset-0 flex flex-col items-center justify-center bg-brown-charcoal/40 backdrop-blur-[2px] transition-colors hover:bg-brown-charcoal/25"
            aria-label="Putar film prewedding"
            @click="startPlayback"
          >
            <span class="relative flex h-20 w-20 items-center justify-center">
              <span
                class="animate-ripple-ring pointer-events-none absolute inset-0 rounded-full border border-champagne/55"
                aria-hidden="true"
              />
              <span
                class="animate-ripple-ring-delay pointer-events-none absolute inset-0 rounded-full border border-champagne/40"
                aria-hidden="true"
              />
              <span
                class="relative flex h-20 w-20 items-center justify-center rounded-full border border-champagne bg-brown-charcoal/70 text-champagne-light shadow-glow transition-transform duration-300 group-hover:scale-110"
              >
                <Play class="ml-1 h-8 w-8 fill-current" />
              </span>
            </span>
            <span class="mt-4 text-xs uppercase tracking-[0.28em] text-ivory">
              Putar Film ({{ videoConfig.durationLabel }})
            </span>
          </button>
        </div>
      </div>

      <p class="mt-5 text-center text-xs text-cream/65">
        Musik latar otomatis dijeda sementara saat film diputar.
      </p>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Play } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { useAudio } from '@/composables/useAudio'
import { normalizeImageUrl } from '@/utils/media'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateLetterboxVideo } from '@/animations/choreographies'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const videoConfig = computed(() => weddingConfig.media.video)
const rootEl = ref(null)
const videoEl = ref(null)
const hasStarted = ref(false)
let ctx = null

const { pauseForVideo, resumeAfterVideo } = useAudio()

const handlePlay = () => {
  hasStarted.value = true
  pauseForVideo()
}

const handlePauseOrEnd = () => {
  resumeAfterVideo()
}

const startPlayback = () => {
  if (!videoEl.value) return
  hasStarted.value = true
  videoEl.value.play().catch(() => {})
}

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    animateLetterboxVideo(rootEl.value)
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
