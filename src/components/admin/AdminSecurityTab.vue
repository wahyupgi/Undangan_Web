<template>
  <div class="max-w-xl rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm sm:p-6">
    <h2 class="font-serif text-2xl font-medium text-brown-espresso">
      Keamanan &amp; Kata Sandi Admin
    </h2>
    <p class="mt-1 text-xs leading-relaxed text-brown-soft">
      Kata sandi disimpan sebagai hash SHA-256 + salt di dalam <code>PropertiesService</code> Google
      Apps Script (tidak pernah disimpan di frontend).
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <div>
        <label class="block text-xs font-medium uppercase tracking-[0.18em] text-brown-soft">
          Kata Sandi Saat Ini
        </label>
        <input
          v-model="currentPassword"
          type="password"
          required
          class="mt-1.5 w-full rounded-xl border border-champagne/40 bg-cream/35 px-4 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-xs font-medium uppercase tracking-[0.18em] text-brown-soft">
          Kata Sandi Baru (Min. 6 Karakter)
        </label>
        <input
          v-model="newPassword"
          type="password"
          required
          minlength="6"
          class="mt-1.5 w-full rounded-xl border border-champagne/40 bg-cream/35 px-4 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-xs font-medium uppercase tracking-[0.18em] text-brown-soft">
          Ulangi Kata Sandi Baru
        </label>
        <input
          v-model="confirmPassword"
          type="password"
          required
          class="mt-1.5 w-full rounded-xl border border-champagne/40 bg-cream/35 px-4 py-2.5 text-sm text-brown-espresso focus:border-champagne focus:bg-ivory focus:outline-none"
        />
      </div>

      <p
        v-if="localError"
        class="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
      >
        {{ localError }}
      </p>

      <AnimatedButton type="submit" variant="dark" :loading="saving">
        <KeyRound class="h-4 w-4" />
        <span>Simpan Kata Sandi Baru</span>
      </AnimatedButton>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { KeyRound } from 'lucide-vue-next'
import AnimatedButton from '@/components/ui/AnimatedButton.vue'

defineProps({
  saving: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['change-password'])

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const localError = ref('')

const submit = () => {
  localError.value = ''
  if (newPassword.value.length < 6) {
    localError.value = 'Kata sandi baru minimal 6 karakter.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    localError.value = 'Konfirmasi kata sandi baru tidak cocok.'
    return
  }
  emit('change-password', {
    currentPassword: currentPassword.value,
    newPassword: newPassword.value,
    onSuccess: () => {
      currentPassword.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
    }
  })
}
</script>
