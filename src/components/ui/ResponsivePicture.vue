<template>
  <img
    v-if="directMode"
    :src="directSrc"
    :alt="alt"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : 'auto'"
    decoding="async"
    :class="imgClass"
  />
  <picture v-else :class="pictureClass">
    <source
      type="image/avif"
      :srcset="`${base}-800.avif 800w, ${base}-1600.avif 1600w`"
      :sizes="sizes"
    />
    <source
      type="image/webp"
      :srcset="`${base}-800.webp 800w, ${base}-1600.webp 1600w`"
      :sizes="sizes"
    />
    <img
      :src="`${base}-800.webp`"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
      :class="imgClass"
    />
  </picture>
</template>

<script setup>
import { computed } from 'vue'
import { isDirectImageSrc, normalizeImageUrl } from '@/utils/media'

const props = defineProps({
  base: {
    type: String,
    required: true
  },
  alt: {
    type: String,
    default: ''
  },
  sizes: {
    type: String,
    default: '(max-width: 768px) 100vw, 50vw'
  },
  eager: {
    type: Boolean,
    default: false
  },
  pictureClass: {
    type: String,
    default: 'block w-full h-full'
  },
  imgClass: {
    type: String,
    default: 'w-full h-full object-cover'
  }
})

const directMode = computed(() => isDirectImageSrc(props.base))
const directSrc = computed(() => normalizeImageUrl(props.base))
</script>
