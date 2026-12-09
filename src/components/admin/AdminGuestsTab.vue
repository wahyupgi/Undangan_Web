<template>
  <div class="space-y-6">
    <!-- Quick ?to= Personal Link Generator -->
    <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
      <h2 class="font-serif text-2xl font-medium text-brown-espresso">
        Generator Link Cepat (Tanpa Token)
      </h2>
      <p class="mt-1 text-xs text-brown-soft">
        Cocok untuk tamu umum yang cukup menampilkan nama di sampul depan (<code>?to=</code>).
      </p>

      <div class="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          v-model.trim="quickName"
          type="text"
          placeholder="Contoh: Bapak Wahyu & Ibu"
          class="flex-1 rounded-xl border border-champagne/40 bg-cream/35 px-4 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
        />
        <button
          type="button"
          class="inline-flex items-center justify-center gap-2 rounded-xl border border-champagne/60 px-4 py-2.5 text-xs font-medium text-brown-espresso hover:bg-champagne hover:text-brown-charcoal"
          :disabled="!quickName"
          @click="copyLink(quickToUrl)"
        >
          <Copy class="h-3.5 w-3.5" />
          <span>Salin Link</span>
        </button>
        <a
          v-if="quickName"
          :href="buildWhatsappHref(quickName, quickToUrl)"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-medium text-white hover:bg-emerald-800"
        >
          <MessageCircle class="h-3.5 w-3.5" />
          <span>Kirim WA</span>
        </a>
      </div>
      <p v-if="quickName" class="mt-2 truncate text-[11px] text-brown-soft">
        {{ quickToUrl }}
      </p>
    </div>

    <!-- Add Tokenized VIP Guest -->
    <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
      <h2 class="font-serif text-2xl font-medium text-brown-espresso">
        Tambah Tamu Bertoken (Tervalidasi Google Sheets)
      </h2>
      <p class="mt-1 text-xs text-brown-soft">
        Tamu bertoken memiliki kuota maksimal &amp; bisa memperbarui RSVP tanpa duplikasi data.
      </p>

      <form class="mt-4 grid gap-3 sm:grid-cols-12" @submit.prevent="submitNewGuest">
        <div class="sm:col-span-5">
          <input
            v-model.trim="newGuest.guest_name"
            type="text"
            required
            maxlength="80"
            placeholder="Nama Tamu (mis. Bapak Wahyu Santoso)"
            class="w-full rounded-xl border border-champagne/40 bg-cream/35 px-4 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
          />
        </div>
        <div class="sm:col-span-3">
          <input
            v-model.trim="newGuest.invitation_token"
            type="text"
            maxlength="32"
            placeholder="Token (kosong = otomatis)"
            class="w-full rounded-xl border border-champagne/40 bg-cream/35 px-4 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
          />
        </div>
        <div class="sm:col-span-2">
          <select
            v-model.number="newGuest.max_guests"
            class="w-full rounded-xl border border-champagne/40 bg-cream/35 px-3 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
          >
            <option v-for="n in 6" :key="n" :value="n">Maks {{ n }} org</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <AnimatedButton type="submit" variant="dark" class="w-full px-4 py-2.5" :loading="saving">
            <UserPlus class="h-4 w-4" />
            <span>Tambah</span>
          </AnimatedButton>
        </div>
      </form>
    </div>

    <!-- Guest List -->
    <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 class="font-serif text-2xl font-medium text-brown-espresso">
          Daftar Tamu Bertoken ({{ filteredGuests.length }})
        </h3>
        <input
          v-model.trim="search"
          type="search"
          placeholder="Cari nama atau token..."
          class="w-full rounded-xl border border-champagne/40 bg-cream/35 px-3.5 py-2 text-xs text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none sm:w-64"
        />
      </div>

      <div v-if="!filteredGuests.length" class="py-8 text-center text-xs text-brown-soft">
        Belum ada tamu bertoken yang terdaftar di sheet <code>Guests</code>.
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="guest in filteredGuests"
          :key="guest.guest_id"
          class="flex flex-col justify-between gap-3 rounded-xl border border-champagne/25 bg-cream/40 p-4 sm:flex-row sm:items-center"
        >
          <div class="min-w-0">
            <p class="font-medium text-brown-espresso">{{ guest.guest_name }}</p>
            <p class="mt-0.5 text-xs text-brown-soft">
              Token: <code class="rounded bg-ivory px-1.5 py-0.5">{{ guest.invitation_token }}</code>
              · Kuota: {{ guest.max_guests }} orang
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg border border-champagne/50 bg-ivory px-3 py-1.5 text-xs font-medium text-brown-espresso hover:bg-champagne hover:text-brown-charcoal"
              @click="copyLink(guestUrl(guest.invitation_token))"
            >
              <Copy class="h-3.5 w-3.5" />
              <span>Salin Link</span>
            </button>

            <a
              :href="buildWhatsappHref(guest.guest_name, guestUrl(guest.invitation_token))"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
            >
              <MessageCircle class="h-3.5 w-3.5" />
              <span>Kirim WA</span>
            </a>

            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700 hover:bg-rose-100"
              :disabled="deletingId === guest.guest_id"
              aria-label="Hapus tamu"
              @click="$emit('delete-guest', guest.guest_id)"
            >
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Copy, MessageCircle, UserPlus, Trash2 } from 'lucide-vue-next'
import { weddingConfig } from '@/config/wedding'
import { copyText } from '@/utils/clipboard'
import { useToast } from '@/composables/useToast'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

const props = defineProps({
  guests: {
    type: Array,
    default: () => []
  },
  saving: {
    type: Boolean,
    default: false
  },
  deletingId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['add-guest', 'delete-guest'])

const { showToast } = useToast()
const quickName = ref('')
const search = ref('')
const newGuest = reactive({
  guest_name: '',
  invitation_token: '',
  max_guests: 2
})

const originBase = computed(() => {
  if (typeof window === 'undefined') return 'https://example.com'
  return `${window.location.origin}${window.location.pathname}`
})

const quickToUrl = computed(() => {
  if (!quickName.value) return originBase.value
  return `${originBase.value}?to=${encodeURIComponent(quickName.value)}`
})

const guestUrl = (token) => `${originBase.value}?guest=${encodeURIComponent(token)}`

const filteredGuests = computed(() => {
  const q = search.value.toLowerCase()
  if (!q) return props.guests
  return props.guests.filter(
    (g) =>
      g.guest_name?.toLowerCase().includes(q) || g.invitation_token?.toLowerCase().includes(q)
  )
})

const copyLink = async (url) => {
  const ok = await copyText(url)
  showToast(ok ? 'Tautan undangan berhasil disalin.' : 'Gagal menyalin tautan.', ok ? 'success' : 'error')
}

const buildWhatsappHref = (name, url) => {
  const text = [
    `Kepada Yth. ${name},`,
    '',
    `Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami (${weddingConfig.couple.displayTitle}) pada ${weddingConfig.wedding.displayDate}.`,
    '',
    `Silakan buka undangan digital kami melalui tautan berikut:`,
    url,
    '',
    `Merupakan suatu kehormatan apabila Anda berkenan hadir dan memberikan doa restu.`
  ].join('\n')
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

const submitNewGuest = () => {
  if (!newGuest.guest_name) return
  emit('add-guest', { ...newGuest })
  newGuest.guest_name = ''
  newGuest.invitation_token = ''
  newGuest.max_guests = 2
}
</script>
