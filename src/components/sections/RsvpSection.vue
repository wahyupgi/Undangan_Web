<template>
  <section id="rsvp" class="relative bg-cream/60 py-24 sm:py-32">
    <div class="mx-auto max-w-3xl px-6 sm:px-10">
      <SectionHeading
        eyebrow="Confirmation of Attendance"
        title="Konfirmasi Kehadiran"
        subtitle="Mohon kesediaan Anda untuk mengonfirmasi kehadiran agar kami dapat mempersiapkan penyambutan terbaik."
      />

      <div class="mt-12 rounded-3xl border border-champagne/35 bg-ivory p-6 shadow-editorial sm:p-10">
        <!-- Verified Guest Banner OR Manual Token Lookup -->
        <div
          v-if="isVerified"
          class="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-champagne/40 bg-cream/70 px-5 py-4"
        >
          <div class="flex items-center gap-3">
            <BadgeCheck class="h-5 w-5 shrink-0 text-champagne-dark" />
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-dark">
                Tamu Terverifikasi
              </p>
              <p class="text-sm font-medium text-brown-espresso">
                {{ verifiedGuest.guest_name }} · Maksimal {{ maxGuests }} tamu
              </p>
            </div>
          </div>
          <span
            v-if="existingRsvp"
            class="rounded-full bg-champagne/20 px-3 py-1 text-[11px] font-medium text-brown-espresso"
          >
            {{
              existingRsvp.attendance_status === 'ATTENDING'
                ? `Terkonfirmasi Hadir (${existingRsvp.guest_count} org)`
                : 'Terkonfirmasi Tidak Hadir'
            }}
          </span>
        </div>

        <div
          v-else-if="showTokenLookup"
          class="mb-7 rounded-2xl border border-champagne/30 bg-cream/55 p-4"
        >
          <p class="text-xs font-medium text-brown-espresso">
            Memiliki Kode Token Undangan Khusus?
          </p>
          <form class="mt-2.5 flex flex-col gap-2 sm:flex-row" @submit.prevent="handleVerifyToken">
            <input
              v-model.trim="manualTokenInput"
              type="text"
              placeholder="Masukkan token (opsional)"
              class="flex-1 rounded-xl border border-champagne/40 bg-ivory px-4 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:outline-none"
            />
            <AnimatedButton type="submit" variant="outline" :loading="isLoadingGuest">
              Cek Token
            </AnimatedButton>
          </form>
          <p v-if="tokenError" class="mt-2 text-xs text-rose-700">{{ tokenError }}</p>
        </div>

        <!-- Require Token Gate (if enabled in config) -->
        <div
          v-if="requireToken && !isVerified"
          class="rounded-2xl border border-champagne/30 bg-cream/50 p-6 text-center"
        >
          <p class="font-serif text-xl text-brown-espresso">
            RSVP Khusus Tamu dengan Link Undangan Personal
          </p>
          <p class="mt-2 text-sm text-brown-soft">
            Silakan buka undangan melalui tautan unik Anda atau masukkan kode token di atas.
          </p>
        </div>

        <!-- Main RSVP Form -->
        <form v-else class="space-y-6" novalidate data-testid="rsvp-form" @submit.prevent="handleSubmit">
          <!-- Honeypot Anti-Spam -->
          <div class="hidden" aria-hidden="true">
            <label for="rsvp-website">Website</label>
            <input id="rsvp-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
          </div>

          <div>
            <label for="rsvp-name" class="block text-xs font-medium uppercase tracking-[0.2em] text-brown-soft">
              Nama Lengkap
            </label>
            <input
              id="rsvp-name"
              v-model="form.guest_name"
              type="text"
              maxlength="80"
              :readonly="isVerified"
              required
              placeholder="Contoh: Bapak Ahmad &amp; Ibu"
              class="mt-2 w-full rounded-xl border border-champagne/40 bg-cream/35 px-4 py-3 text-sm text-brown-espresso placeholder:text-brown-soft/50 focus:border-champagne focus:bg-ivory focus:outline-none read-only:bg-cream/60"
            />
          </div>

          <div>
            <span class="block text-xs font-medium uppercase tracking-[0.2em] text-brown-soft">
              Status Kehadiran
            </span>
            <div class="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                class="flex items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-medium transition-all"
                :class="
                  form.attendance_status === 'ATTENDING'
                    ? 'border-champagne bg-champagne text-brown-charcoal shadow-sm'
                    : 'border-champagne/35 bg-ivory text-brown-soft hover:border-champagne'
                "
                @click="setStatus('ATTENDING')"
              >
                <Check class="h-4 w-4" />
                <span>Hadir</span>
              </button>

              <button
                type="button"
                class="flex items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-medium transition-all"
                :class="
                  form.attendance_status === 'NOT_ATTENDING'
                    ? 'border-brown-espresso bg-brown-espresso text-ivory shadow-sm'
                    : 'border-champagne/35 bg-ivory text-brown-soft hover:border-champagne'
                "
                @click="setStatus('NOT_ATTENDING')"
              >
                <X class="h-4 w-4" />
                <span>Berhalangan</span>
              </button>
            </div>
          </div>

          <div v-if="form.attendance_status === 'ATTENDING'">
            <label for="rsvp-count" class="block text-xs font-medium uppercase tracking-[0.2em] text-brown-soft">
              Jumlah Tamu (Maks. {{ maxGuests }} Orang)
            </label>
            <select
              id="rsvp-count"
              v-model.number="form.guest_count"
              class="mt-2 w-full rounded-xl border border-champagne/40 bg-cream/35 px-4 py-3 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
            >
              <option v-for="n in guestOptions" :key="n" :value="n">
                {{ n }} Orang
              </option>
            </select>
          </div>

          <div v-if="formErrors.length" class="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs text-rose-800">
            <p v-for="err in formErrors" :key="err">{{ err }}</p>
          </div>

          <div
            v-if="submitSuccessMessage"
            class="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900"
          >
            <CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>{{ submitSuccessMessage }}</span>
          </div>

          <div
            v-if="apiNotice"
            class="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900"
          >
            {{ apiNotice }}
          </div>

          <AnimatedButton
            type="submit"
            variant="dark"
            class="w-full py-4"
            :loading="isSubmitting"
            data-testid="rsvp-submit-btn"
          >
            <Send class="h-4 w-4" />
            <span>{{ existingRsvp ? 'Perbarui Konfirmasi Kehadiran' : 'Kirim Konfirmasi Kehadiran' }}</span>
          </AnimatedButton>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { BadgeCheck, Check, X, Send, CheckCircle2 } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { weddingApi, isApiConfigured } from '@/services/api'
import { validateRsvpPayload } from '@/utils/sanitize'
import { useGuestContext } from '@/composables/useGuestContext'
import { useToast } from '@/composables/useToast'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const {
  rawToParam,
  token,
  verifiedGuest,
  existingRsvp,
  maxGuests,
  isVerified,
  isLoadingGuest,
  tokenError,
  lookupToken,
  setExistingRsvp
} = useGuestContext()

const { showToast } = useToast()

const requireToken = computed(() => weddingConfig.features.requireTokenForRsvp)
const showTokenLookup = computed(() => requireToken.value && !isVerified.value)
const manualTokenInput = ref('')

const form = reactive({
  guest_name: '',
  attendance_status: 'ATTENDING',
  guest_count: 1,
  website: ''
})

const isSubmitting = ref(false)
const formErrors = ref([])
const submitSuccessMessage = ref('')
const apiNotice = ref('')

const guestOptions = computed(() => {
  return Array.from({ length: maxGuests.value }, (_, i) => i + 1)
})

watch(
  [verifiedGuest, existingRsvp, rawToParam],
  () => {
    if (verifiedGuest.value?.guest_name) {
      form.guest_name = verifiedGuest.value.guest_name
    } else if (rawToParam.value && !form.guest_name) {
      form.guest_name = rawToParam.value
    }

    if (existingRsvp.value) {
      form.attendance_status = existingRsvp.value.attendance_status || 'ATTENDING'
      form.guest_count = existingRsvp.value.guest_count || 1
    }
  },
  { immediate: true }
)

const setStatus = (status) => {
  form.attendance_status = status
  if (status === 'NOT_ATTENDING') {
    form.guest_count = 0
  } else if (form.guest_count < 1) {
    form.guest_count = 1
  }
}

const handleVerifyToken = async () => {
  if (!manualTokenInput.value) return
  const ok = await lookupToken(manualTokenInput.value)
  if (ok) {
    showToast('Token undangan terverifikasi.', 'success')
  }
}

const handleSubmit = async () => {
  if (isSubmitting.value) return
  formErrors.value = []
  submitSuccessMessage.value = ''
  apiNotice.value = ''

  const check = validateRsvpPayload(
    {
      token: token.value,
      guest_name: form.guest_name,
      attendance_status: form.attendance_status,
      guest_count: form.attendance_status === 'ATTENDING' ? form.guest_count : 0,
      website: form.website
    },
    maxGuests.value
  )

  if (!check.valid) {
    formErrors.value = check.errors
    return
  }

  if (!isApiConfigured()) {
    apiNotice.value =
      'Endpoint Google Apps Script (VITE_GOOGLE_SCRIPT_URL) belum dikonfigurasi. Hubungkan Apps Script untuk menyimpan RSVP ke Google Sheets.'
    return
  }

  isSubmitting.value = true
  const res = await weddingApi.submitRSVP(check.sanitized)
  isSubmitting.value = false

  if (res.ok) {
    const saved = res.data?.rsvp || {
      attendance_status: check.sanitized.attendance_status,
      guest_count: check.sanitized.guest_count
    }
    if (isVerified.value) {
      setExistingRsvp(saved)
    }
    submitSuccessMessage.value =
      check.sanitized.attendance_status === 'ATTENDING'
        ? 'Terima kasih! Konfirmasi kehadiran Anda telah tercatat di sistem undangan kami.'
        : 'Terima kasih atas konfirmasinya. Doa restu Anda tetap sangat berarti bagi kami.'
    showToast('RSVP berhasil disimpan.', 'success')
  } else {
    formErrors.value = [res.error || 'Gagal menyimpan RSVP. Silakan coba kembali.']
    showToast('Gagal menyimpan RSVP.', 'error')
  }
}
</script>
