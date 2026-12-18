<template>
  <button
    v-if="enabled"
    type="button"
    class="animate-float-in-down fixed right-4 top-4 z-40 flex items-center gap-2.5 rounded-full border bg-brown-charcoal/80 p-1.5 pr-3.5 text-ivory backdrop-blur-md transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:right-6 sm:top-6"
    :class="isPlaying ? 'border-champagne/70 shadow-glow' : 'border-champagne/40 shadow-editorial'"
    :aria-label="isPlaying ? 'Jeda musik latar' : 'Putar musik latar'"
    :title="trackTitle"
    @click="toggle"
  >
    <span
      class="relative flex h-9 w-9 items-center justify-center rounded-full border border-champagne/60 bg-gradient-to-br from-brown-espresso via-brown-charcoal to-champagne-dark"
      :class="{ 'animate-disc-spin': isPlaying }"
    >
      <Disc3 class="h-4 w-4 text-champagne-light" />
      <span
        v-if="isPlaying"
        class="animate-ripple-ring pointer-events-none absolute -inset-1 rounded-full border border-champagne/45"
      />
    </span>
    <span class="hidden text-left sm:block">
      <span class="block text-[9px] uppercase tracking-[0.22em] text-champagne-light">
        {{ isPlaying ? 'Now Playing' : 'Soundtrack' }}
      </span>
      <span class="block max-w-[120px] truncate text-[11px] font-medium text-ivory/90">
        {{ trackTitle }}
      </span>
    </span>
    <span class="flex h-4 items-end gap-0.5" aria-hidden="true">
      <span
        v-for="bar in 3"
        :key="bar"
        class="eq-bar h-3.5 w-0.5 rounded-full bg-champagne-light transition-opacity duration-300"
        :class="isPlaying ? `eq-bar-${bar} opacity-100` : 'scale-y-[0.3] opacity-50'"
      />
    </span>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { Disc3 } from 'lucide-vue-next'
import { useAudio } from '@/composables/useAudio'
import { weddingConfig } from '@/config/wedding'

const enabled = computed(() => weddingConfig.features.enableMusic)
const trackTitle = computed(() => weddingConfig.media.music.title)
const { isPlaying, toggle } = useAudio()
</script>
