<template>
  <section id="wishes" ref="rootEl" class="relative bg-ivory py-24 sm:py-32">
    <div class="mx-auto max-w-5xl px-6 sm:px-10">
      <SectionHeading
        eyebrow="Prayers &amp; Blessings"
        title="Ucapan &amp; Doa Restu"
        subtitle="Titipkan doa terbaik Anda untuk mengiringi langkah awal kami membangun keluarga."
      />

      <div class="mt-14 grid gap-10 lg:grid-cols-12">
        <!-- Wish Form -->
        <div data-wish-reveal class="lg:col-span-5">
          <form
            class="rounded-3xl border border-champagne/35 bg-cream/60 p-6 shadow-editorial sm:p-8"
            novalidate
            @submit.prevent="handleSubmit"
          >
            <div class="hidden" aria-hidden="true">
              <label for="wish-website">Website</label>
              <input id="wish-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
            </div>

            <div>
              <label for="wish-name" class="block text-xs font-medium uppercase tracking-[0.2em] text-brown-soft">
                Nama Anda
              </label>
              <input
                id="wish-name"
                v-model="form.guest_name"
                type="text"
                maxlength="80"
                required
                placeholder="Nama pengirim ucapan"
                class="mt-2 w-full rounded-xl border border-champagne/40 bg-ivory px-4 py-3 text-sm text-brown-espresso focus:border-champagne focus:outline-none"
              />
            </div>

            <div class="mt-5">
              <div class="flex items-center justify-between">
                <label for="wish-message" class="block text-xs font-medium uppercase tracking-[0.2em] text-brown-soft">
                  Ucapan &amp; Doa
                </label>
                <span class="text-[11px] text-brown-soft">{{ form.message.length }}/450</span>
              </div>
              <textarea
                id="wish-message"
                v-model="form.message"
                rows="4"
                maxlength="450"
                required
                placeholder="Tuliskan doa dan harapan hangat untuk kedua mempelai..."
                class="mt-2 w-full resize-none rounded-xl border border-champagne/40 bg-ivory px-4 py-3 text-sm text-brown-espresso focus:border-champagne focus:outline-none"
              />
            </div>

            <div v-if="errors.length" class="mt-4 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800">
              <p v-for="e in errors" :key="e">{{ e }}</p>
            </div>

            <div v-if="successNotice" class="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900">
              {{ successNotice }}
            </div>

            <AnimatedButton
              type="submit"
              variant="dark"
              class="mt-6 w-full"
              :loading="isSubmitting"
              data-testid="wish-submit-btn"
            >
              <MessageSquareHeart class="h-4 w-4" />
              <span>Kirim Ucapan</span>
            </AnimatedButton>
          </form>
        </div>

        <!-- Wishes Wall -->
        <div data-wish-reveal class="lg:col-span-7">
          <div class="mb-4 flex items-center justify-between">
            <p class="text-xs uppercase tracking-[0.24em] text-champagne-dark">
              {{ isPreviewMode ? 'Contoh Ucapan (Mode Pratinjau)' : `Ucapan Terpublikasi (${wishes.length})` }}
            </p>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 text-xs font-medium text-brown-soft hover:text-brown-espresso"
              :disabled="isLoading"
              @click="fetchWishes"
            >
              <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': isLoading }" />
              <span>Segarkan</span>
            </button>
          </div>

          <div v-if="fetchError" class="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
            {{ fetchError }}
          </div>

          <div v-if="isLoading && !wishes.length" class="space-y-4">
            <div v-for="n in 3" :key="n" class="h-28 animate-pulse rounded-2xl bg-cream" />
          </div>

          <div v-else-if="!wishes.length" class="rounded-2xl border border-champagne/30 bg-cream/40 p-8 text-center">
            <p class="font-serif text-xl text-brown-espresso">Belum ada ucapan yang ditampilkan</p>
            <p class="mt-1 text-xs text-brown-soft">
              Jadilah yang pertama menuliskan doa restu untuk {{ weddingConfig.couple.displayTitle }}.
            </p>
          </div>

          <TransitionGroup
            v-else
            name="wish-card"
            tag="div"
            class="max-h-[520px] space-y-4 overflow-y-auto pr-1"
          >
            <article
              v-for="wish in wishes"
              :key="wish.wish_id"
              class="rounded-2xl border border-champagne/25 bg-cream/45 p-5 transition-colors hover:bg-cream/75"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span
                    class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-champagne/25 font-serif text-sm font-semibold text-brown-espresso"
                  >
                    {{ initials(wish.guest_name) }}
                  </span>
                  <div>
                    <h3 class="font-serif text-lg font-semibold text-brown-espresso">
                      {{ wish.guest_name }}
                    </h3>
                    <p class="text-[11px] text-brown-soft">
                      {{ formatRelativeJakartaTime(wish.created_at) }}
                    </p>
                  </div>
                </div>
                <Quote class="h-4 w-4 shrink-0 text-champagne/70" />
              </div>
              <p class="mt-3 text-sm leading-relaxed text-brown-warm">
                {{ wish.message }}
              </p>
            </article>
          </TransitionGroup>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { MessageSquareHeart, RefreshCw, Quote } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { weddingApi, isApiConfigured } from '@/services/api'
import { validateWishPayload } from '@/utils/sanitize'
import { formatRelativeJakartaTime } from '@/utils/formatters'
import { useGuestContext } from '@/composables/useGuestContext'
import { useToast } from '@/composables/useToast'
import { createGsapContext } from '@/animations/gsapSetup'
import { animateCardReveal } from '@/animations/choreographies'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const rootEl = ref(null)
let ctx = null

const { verifiedGuest, rawToParam, token } = useGuestContext()
const { showToast } = useToast()

const wishes = ref([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const fetchError = ref('')
const errors = ref([])
const successNotice = ref('')
const isPreviewMode = ref(false)

const form = reactive({
  guest_name: '',
  message: '',
  website: ''
})

watch(
  [verifiedGuest, rawToParam],
  () => {
    if (!form.guest_name) {
      form.guest_name = verifiedGuest.value?.guest_name || rawToParam.value || ''
    }
  },
  { immediate: true }
)

const initials = (name) => {
  return String(name || 'T')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

const fetchWishes = async () => {
  if (!isApiConfigured()) {
    isPreviewMode.value = true
    wishes.value = [...weddingConfig.fallbackWishes]
    return
  }

  isPreviewMode.value = false
  isLoading.value = true
  fetchError.value = ''

  const res = await weddingApi.getWishes({ limit: 30, offset: 0 })
  isLoading.value = false

  if (res.ok && Array.isArray(res.data?.wishes)) {
    wishes.value = res.data.wishes
  } else {
    fetchError.value = 'Daftar ucapan sedang tidak dapat dimuat. Anda tetap dapat menikmati undangan.'
    if (!wishes.value.length) {
      wishes.value = [...weddingConfig.fallbackWishes]
    }
  }
}

const handleSubmit = async () => {
  if (isSubmitting.value) return
  errors.value = []
  successNotice.value = ''

  const check = validateWishPayload({
    token: token.value,
    guest_name: form.guest_name,
    message: form.message,
    website: form.website
  })

  if (!check.valid) {
    errors.value = check.errors
    return
  }

  if (!isApiConfigured()) {
    // Preview-only local append when script URL is unconfigured
    wishes.value.unshift({
      wish_id: `LOCAL-${Date.now()}`,
      guest_name: check.sanitized.guest_name,
      message: check.sanitized.message,
      created_at: new Date().toISOString()
    })
    form.message = ''
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wedding:celebrate'))
    }
    successNotice.value = 'Ucapan ditambahkan dalam mode pratinjau lokal (Apps Script belum dikonfigurasi).'
    return
  }

  isSubmitting.value = true
  const res = await weddingApi.submitWish(check.sanitized)
  isSubmitting.value = false

  if (res.ok) {
    const savedWish = res.data?.wish
    if (savedWish?.status === 'APPROVED') {
      wishes.value.unshift(savedWish)
      successNotice.value = 'Terima kasih! Ucapan dan doa Anda telah dipublikasikan.'
    } else {
      successNotice.value =
        'Terima kasih! Ucapan Anda telah tersimpan dan akan tampil setelah disetujui oleh mempelai.'
    }
    form.message = ''
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wedding:celebrate'))
    }
    showToast('Ucapan berhasil dikirim.', 'success')
  } else {
    errors.value = [res.error || 'Gagal mengirim ucapan.']
    showToast('Gagal mengirim ucapan.', 'error')
  }
}

onMounted(() => {
  ctx = createGsapContext(rootEl, () => {
    const revealEls = rootEl.value?.querySelectorAll('[data-wish-reveal]')
    animateCardReveal(revealEls, rootEl.value)
  })
  fetchWishes()
})

onUnmounted(() => {
  ctx?.revert()
})
</script>
