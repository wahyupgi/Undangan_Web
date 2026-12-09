<template>
  <div
    class="pointer-events-none fixed inset-x-0 top-5 z-50 flex flex-col items-center gap-2 px-4"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-center gap-3 rounded-full border px-5 py-2.5 text-xs font-medium shadow-editorial backdrop-blur-md"
        :class="toastClasses(toast.type)"
      >
        <CheckCircle2 v-if="toast.type === 'success'" class="h-4 w-4 text-champagne" />
        <AlertCircle v-else-if="toast.type === 'error'" class="h-4 w-4 text-rose-400" />
        <Sparkles v-else class="h-4 w-4 text-champagne" />
        <span>{{ toast.message }}</span>
        <button
          type="button"
          class="ml-1 opacity-60 hover:opacity-100"
          aria-label="Tutup notifikasi"
          @click="dismissToast(toast.id)"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { CheckCircle2, AlertCircle, Sparkles, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'

const { toasts, dismissToast } = useToast()

const toastClasses = (type) => {
  if (type === 'error') {
    return 'border-rose-400/40 bg-brown-charcoal/90 text-ivory'
  }
  return 'border-champagne/40 bg-brown-charcoal/90 text-ivory'
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-14px) scale(0.96);
}
</style>
