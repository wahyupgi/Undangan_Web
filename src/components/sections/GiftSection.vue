<template>
  <section id="gift" ref="rootEl" class="relative bg-cream/65 py-24 sm:py-28">
    <div class="mx-auto max-w-4xl px-6 text-center sm:px-10">
      <SectionHeading
        eyebrow="Wedding Gift"
        title="Tanda Kasih"
        :subtitle="weddingConfig.gifts.subtitle"
      />

      <div ref="ctaEl" class="mt-8">
        <AnimatedButton
          variant="outline"
          :aria-expanded="isOpen"
          data-testid="gift-toggle-btn"
          @click="isOpen = !isOpen"
        >
          <Gift class="h-4 w-4" />
          <span>{{ isOpen ? 'Tutup Detail Tanda Kasih' : 'Kirim Tanda Kasih' }}</span>
        </AnimatedButton>
      </div>

      <Transition name="expand">
        <div v-if="isOpen" class="mt-10 space-y-6 text-left">
          <div class="grid gap-6 sm:grid-cols-2">
            <article
              v-for="(acc, idx) in weddingConfig.gifts.accounts"
              :key="acc.id"
              class="spotlight-card tilt-card luxury-border-glow animate-luxury-enter relative overflow-hidden rounded-3xl border border-champagne/40 bg-gradient-to-br from-ivory via-cream/65 to-ivory p-6 shadow-editorial"
              :style="{ animationDelay: `${idx * 90}ms` }"
              @mousemove="onCardMove"
              @mouseleave="onTiltLeave"
            >
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-dark">
                  {{ acc.bankName }}
                </span>
                <CreditCard class="h-5 w-5 text-champagne" />
              </div>

              <p class="mt-5 font-serif text-3xl font-medium tracking-wider text-brown-espresso">
                {{ acc.accountNumber }}
              </p>
              <p class="mt-1 text-sm font-medium text-brown-warm">a.n. {{ acc.accountHolder }}</p>
              <p class="text-xs text-brown-soft">{{ acc.branch }}</p>

              <button
                type="button"
                class="mt-5 inline-flex items-center gap-2 rounded-full border border-champagne/60 px-4 py-2 text-xs font-medium text-brown-espresso transition-colors hover:bg-champagne hover:text-brown-charcoal"
                :data-testid="`copy-account-${acc.id}`"
                @click="handleCopy(acc.id, acc.accountNumber, acc.bankName)"
              >
                <Check v-if="copiedId === acc.id" class="h-3.5 w-3.5 text-emerald-700" />
                <Copy v-else class="h-3.5 w-3.5" />
                <span>{{ copiedId === acc.id ? 'Tersalin!' : 'Salin Rekening' }}</span>
              </button>
            </article>
          </div>

          <!-- Optional QRIS & Physical Gift Address -->
          <div class="grid gap-6 sm:grid-cols-2">
            <div
              v-if="weddingConfig.gifts.qrisImage"
              class="spotlight-card animate-luxury-enter flex flex-col items-center justify-center rounded-3xl border border-champagne/35 bg-ivory p-6 text-center shadow-editorial transition-transform duration-300 hover:-translate-y-1"
              style="animation-delay: 180ms"
              @mousemove="onSpotlightMove"
            >
              <img
                :src="normalizeImageUrl(weddingConfig.gifts.qrisImage)"
                :alt="weddingConfig.gifts.qrisLabel"
                class="h-44 w-44 rounded-xl border border-champagne/25 object-contain p-2"
                loading="lazy"
              />
              <p class="mt-3 text-xs font-medium text-brown-soft">
                {{ weddingConfig.gifts.qrisLabel }}
              </p>
            </div>

            <div
              v-if="weddingConfig.gifts.shippingAddress"
              class="spotlight-card animate-luxury-enter flex flex-col justify-between rounded-3xl border border-champagne/35 bg-ivory p-6 shadow-editorial transition-transform duration-300 hover:-translate-y-1"
              style="animation-delay: 240ms"
              @mousemove="onSpotlightMove"
            >
              <div>
                <div class="flex items-center gap-2 text-champagne-dark">
                  <Package class="h-4 w-4" />
                  <span class="text-[11px] font-semibold uppercase tracking-[0.22em]">
                    Kirim Kado Fisik
                  </span>
                </div>
                <p class="mt-4 font-serif text-xl font-medium text-brown-espresso">
                  {{ weddingConfig.gifts.shippingAddress.recipient }}
                </p>
                <p class="mt-1 text-xs text-brown-soft">
                  {{ weddingConfig.gifts.shippingAddress.phone }}
                </p>
                <p class="mt-3 text-sm leading-relaxed text-brown-warm">
                  {{ weddingConfig.gifts.shippingAddress.address }}
                </p>
              </div>

              <button
                type="button"
                class="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-champagne/60 px-4 py-2 text-xs font-medium text-brown-espresso transition-colors hover:bg-champagne hover:text-brown-charcoal"
                @click="handleCopy('address', weddingConfig.gifts.shippingAddress.address, 'Alamat Pengiriman')"
              >
                <Check v-if="copiedId === 'address'" class="h-3.5 w-3.5 text-emerald-700" />
                <Copy v-else class="h-3.5 w-3.5" />
                <span>{{ copiedId === 'address' ? 'Alamat Tersalin!' : 'Salin Alamat' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Gift, CreditCard, Copy, Check, Package } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { copyText } from '@/utils/clipboard'
import { normalizeImageUrl } from '@/utils/media'
import { useToast } from '@/composables/useToast'
import { useSpotlight } from '@/composables/useSpotlight'
import { useTilt3D } from '@/composables/useTilt3D'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateCardReveal } from '@/animations/choreographies'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const rootEl = ref(null)
const ctaEl = ref(null)
const isOpen = ref(false)
const copiedId = ref('')
let ctx = null
const { showToast } = useToast()
const { onSpotlightMove } = useSpotlight()
const { onTiltMove, onTiltLeave } = useTilt3D({ maxTilt: 7, scale: 1.015 })

const onCardMove = (e) => {
  onSpotlightMove(e)
  onTiltMove(e)
}

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    if (ctaEl.value) {
      animateCardReveal([ctaEl.value], rootEl.value)
    }
  })
})

onUnmounted(() => {
  ctx?.revert()
})

const handleCopy = async (id, value, label) => {
  const ok = await copyText(value)
  if (ok) {
    copiedId.value = id
    showToast(`${label} berhasil disalin.`, 'success')
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = ''
    }, 2400)
  } else {
    showToast('Gagal menyalin teks. Silakan salin secara manual.', 'error')
  }
}
</script>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
