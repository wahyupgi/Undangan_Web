<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex flex-col justify-between bg-brown-charcoal/95 p-4 text-ivory backdrop-blur-lg sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-label="Galeri Foto Fullscreen"
        @click.self="$emit('close')"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <!-- Top Bar -->
        <div class="flex items-center justify-between">
          <p class="text-xs uppercase tracking-[0.26em] text-champagne-light">
            {{ activeIndex + 1 }} / {{ items.length }} · {{ currentItem?.title }}
          </p>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-champagne/40 bg-brown-espresso/80 text-ivory transition-colors hover:bg-champagne hover:text-brown-charcoal"
            aria-label="Tutup galeri"
            @click="$emit('close')"
          >
            <X class="h-5 w-5" />
          </button>
        </div>

        <!-- Center Stage -->
        <div class="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-4">
          <button
            type="button"
            class="absolute left-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-champagne/40 bg-brown-charcoal/70 text-ivory transition-colors hover:bg-champagne hover:text-brown-charcoal sm:left-2"
            aria-label="Foto sebelumnya"
            @click="prev"
          >
            <ChevronLeft class="h-5 w-5" />
          </button>

          <Transition name="lightbox-photo" mode="out-in">
            <div
              v-if="currentItem"
              :key="currentItem.id"
              class="max-h-[75vh] max-w-full overflow-hidden rounded-2xl border border-champagne/25 shadow-editorial"
            >
              <ResponsivePicture
                :base="currentItem.imageBase"
                :alt="currentItem.alt"
                sizes="100vw"
                :eager="true"
                img-class="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </Transition>

          <button
            type="button"
            class="absolute right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-champagne/40 bg-brown-charcoal/70 text-ivory transition-colors hover:bg-champagne hover:text-brown-charcoal sm:right-2"
            aria-label="Foto berikutnya"
            @click="next"
          >
            <ChevronRight class="h-5 w-5" />
          </button>
        </div>

        <!-- Caption -->
        <div class="text-center">
          <p class="font-serif text-xl text-ivory sm:text-2xl">{{ currentItem?.title }}</p>
          <p class="mt-1 text-xs text-cream/75 sm:text-sm">{{ currentItem?.caption }}</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import ResponsivePicture from '@/components/ui/ResponsivePicture.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  items: {
    type: Array,
    default: () => []
  },
  activeIndex: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['close', 'update:activeIndex'])

const currentItem = computed(() => props.items[props.activeIndex] || null)

let touchStartX = 0

const prev = () => {
  if (!props.items.length) return
  emit('update:activeIndex', (props.activeIndex - 1 + props.items.length) % props.items.length)
}

const next = () => {
  if (!props.items.length) return
  emit('update:activeIndex', (props.activeIndex + 1) % props.items.length)
}

const onTouchStart = (e) => {
  touchStartX = e.changedTouches?.[0]?.clientX || 0
}

const onTouchEnd = (e) => {
  const endX = e.changedTouches?.[0]?.clientX || 0
  const delta = endX - touchStartX
  if (Math.abs(delta) > 45) {
    if (delta > 0) prev()
    else next()
  }
}

const onKeyDown = (e) => {
  if (!props.open) return
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.lightbox-enter-active,
.lightbox-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
  transform: scale(1.02);
}
</style>
