<template>
  <div
    class="marquee-wrapper relative overflow-hidden border-y border-champagne/25 bg-brown-charcoal py-3.5 text-champagne-light"
    role="region"
    aria-label="Sorotan Undangan"
  >
    <div class="marquee-track flex items-center whitespace-nowrap">
      <div class="flex items-center gap-8 pr-8">
        <template v-for="(item, idx) in items" :key="`track-a-${idx}`">
          <span class="text-[11px] font-medium uppercase tracking-[0.3em]">
            {{ item }}
          </span>
          <span class="text-xs text-champagne" aria-hidden="true">✦</span>
        </template>
      </div>

      <div class="flex items-center gap-8 pr-8" aria-hidden="true">
        <template v-for="(item, idx) in items" :key="`track-b-${idx}`">
          <span class="text-[11px] font-medium uppercase tracking-[0.3em]">
            {{ item }}
          </span>
          <span class="text-xs text-champagne">✦</span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { weddingConfig } from '@/config/wedding'

const items = computed(() => [
  weddingConfig.couple.displayTitle,
  weddingConfig.wedding.shortDate,
  weddingConfig.wedding.locationSummary,
  'Two Souls, One Timeless Promise',
  weddingConfig.wedding.hashtag
])
</script>
