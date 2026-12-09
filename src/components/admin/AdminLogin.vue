<template>
  <div class="flex min-h-screen items-center justify-center bg-ivory px-4 py-12 text-brown-espresso">
    <div class="w-full max-w-md rounded-3xl border border-champagne/40 bg-cream/60 p-8 shadow-editorial sm:p-10">
      <div class="text-center">
        <div
          class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-champagne/50 bg-ivory text-champagne-dark"
        >
          <Lock class="h-6 w-6" />
        </div>
        <p class="text-[11px] font-medium uppercase tracking-[0.3em] text-champagne-dark">
          Private Control Panel
        </p>
        <h1 class="mt-2 font-serif text-3xl font-medium text-brown-espresso">
          Admin Undangan
        </h1>
        <p class="mt-2 text-xs leading-relaxed text-brown-soft">
          Masuk untuk mengelola konten undangan, daftar tamu, RSVP, dan moderasi ucapan.
        </p>
      </div>

      <div
        v-if="!apiReady"
        class="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"
      >
        Endpoint <code>VITE_GOOGLE_SCRIPT_URL</code> belum diatur di <code>.env</code>. Hubungkan
        Google Apps Script terlebih dahulu agar Admin Panel dapat login dan menyimpan data.
      </div>

      <form class="mt-7 space-y-5" @submit.prevent="submit">
        <div>
          <label
            for="admin-password"
            class="block text-xs font-medium uppercase tracking-[0.2em] text-brown-soft"
          >
            Kata Sandi Admin
          </label>
          <div class="relative mt-2">
            <input
              id="admin-password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
              placeholder="Masukkan kata sandi admin"
              class="w-full rounded-xl border border-champagne/45 bg-ivory py-3 pl-4 pr-11 text-sm text-brown-espresso focus:border-champagne focus:outline-none"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-brown-soft hover:text-brown-espresso"
              :aria-label="showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" class="h-4 w-4" />
              <Eye v-else class="h-4 w-4" />
            </button>
          </div>
        </div>

        <p
          v-if="errorMessage"
          class="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
        >
          {{ errorMessage }}
        </p>

        <AnimatedButton
          type="submit"
          variant="dark"
          class="w-full py-3.5"
          :loading="loading"
          :disabled="!apiReady"
        >
          <LogIn class="h-4 w-4" />
          <span>Masuk ke Panel Admin</span>
        </AnimatedButton>
      </form>

      <div class="mt-6 text-center">
        <a
          href="#"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-brown-soft hover:text-brown-espresso"
          @click.prevent="$emit('back-to-site')"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          <span>Kembali ke Halaman Undangan</span>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Lock, Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-vue-next'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  errorMessage: {
    type: String,
    default: ''
  },
  apiReady: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['login', 'back-to-site'])

const password = ref('')
const showPassword = ref(false)

const submit = () => {
  if (!password.value) return
  emit('login', password.value)
}
</script>
