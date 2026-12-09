<template>
  <AdminLogin
    v-if="!adminToken"
    :loading="isLoggingIn"
    :error-message="loginError"
    :api-ready="apiConfigured"
    @login="handleLogin"
    @back-to-site="exitAdminMode"
  />

  <div v-else class="min-h-screen bg-cream/55 text-brown-espresso">
    <!-- Top Admin Header -->
    <header class="sticky top-0 z-30 border-b border-champagne/30 bg-ivory/90 backdrop-blur-md">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <div>
          <p class="text-[10px] font-semibold uppercase tracking-[0.28em] text-champagne-dark">
            Control Admin
          </p>
          <h1 class="font-serif text-xl font-medium text-brown-espresso sm:text-2xl">
            {{ weddingConfig.couple.displayTitle }}
          </h1>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full border border-champagne/50 bg-ivory px-3.5 py-1.5 text-xs font-medium text-brown-espresso hover:bg-champagne hover:text-brown-charcoal"
            :disabled="isLoadingDashboard"
            @click="loadDashboard"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': isLoadingDashboard }" />
            <span class="hidden sm:inline">Segarkan</span>
          </button>

          <a
            href="./"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 rounded-full border border-champagne/50 bg-ivory px-3.5 py-1.5 text-xs font-medium text-brown-espresso hover:bg-champagne hover:text-brown-charcoal"
          >
            <ExternalLink class="h-3.5 w-3.5" />
            <span class="hidden sm:inline">Lihat Undangan</span>
          </a>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full bg-brown-espresso px-3.5 py-1.5 text-xs font-medium text-ivory hover:bg-brown-charcoal"
            @click="handleLogout"
          >
            <LogOut class="h-3.5 w-3.5" />
            <span class="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-8">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors"
          :class="
            activeTab === tab.id
              ? 'bg-champagne text-brown-charcoal shadow-sm'
              : 'text-brown-soft hover:bg-cream hover:text-brown-espresso'
          "
          @click="activeTab = tab.id"
        >
          <component :is="tab.icon" class="h-3.5 w-3.5" />
          <span>{{ tab.label }}</span>
        </button>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-7 sm:px-8">
      <!-- Default Password Warning -->
      <div
        v-if="isDefaultPassword"
        class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400 bg-amber-50 px-5 py-3.5 text-xs text-amber-900"
      >
        <span>
          <strong>Keamanan:</strong> Anda masih memakai kata sandi bawaan. Segera ganti kata sandi
          admin sebelum membagikan undangan ke publik.
        </span>
        <button
          type="button"
          class="rounded-full bg-amber-800 px-3.5 py-1.5 font-medium text-white hover:bg-amber-900"
          @click="activeTab = 'security'"
        >
          Ganti Sandi Sekarang
        </button>
      </div>

      <!-- Tab: Overview -->
      <div v-if="activeTab === 'overview'" class="space-y-6">
        <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm">
            <p class="text-[11px] uppercase tracking-[0.2em] text-brown-soft">Tamu Bertoken</p>
            <p class="mt-2 font-serif text-4xl font-medium text-brown-espresso">
              {{ stats.total_guests }}
            </p>
          </div>
          <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm">
            <p class="text-[11px] uppercase tracking-[0.2em] text-brown-soft">Konfirmasi Hadir</p>
            <p class="mt-2 font-serif text-4xl font-medium text-emerald-800">
              {{ stats.attending_rsvps }}
            </p>
            <p class="mt-1 text-xs text-brown-soft">Total {{ stats.total_pax }} orang</p>
          </div>
          <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm">
            <p class="text-[11px] uppercase tracking-[0.2em] text-brown-soft">Ucapan</p>
            <p class="mt-2 font-serif text-4xl font-medium text-brown-espresso">
              {{ stats.total_wishes }}
            </p>
            <p class="mt-1 text-xs text-amber-700">{{ stats.pending_wishes }} menunggu moderasi</p>
          </div>
          <div class="rounded-2xl border border-champagne/35 bg-ivory p-5 shadow-sm">
            <p class="text-[11px] uppercase tracking-[0.2em] text-brown-soft">Kunjungan</p>
            <p class="mt-2 font-serif text-4xl font-medium text-brown-espresso">
              {{ stats.total_visits }}
            </p>
          </div>
        </div>

        <div class="rounded-2xl border border-champagne/35 bg-ivory p-6 shadow-sm">
          <h2 class="font-serif text-2xl font-medium text-brown-espresso">Panduan Singkat</h2>
          <ul class="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-brown-soft">
            <li>
              Buka tab <strong>Edit Konten</strong> untuk mengubah nama mempelai, orang tua, tanggal,
              lokasi acara, kisah cinta, foto/video URL, rekening, serta mengaktifkan/mematikan section.
            </li>
            <li>
              Buka tab <strong>Tamu &amp; WA</strong> untuk membuat link undangan personal dan mengirim
              langsung via WhatsApp.
            </li>
            <li>
              Buka tab <strong>Ucapan</strong> untuk menyetujui (<code>APPROVED</code>) ucapan yang
              masuk agar tampil di halaman publik.
            </li>
          </ul>
        </div>
      </div>

      <!-- Tab: Content Editor -->
      <AdminContentTab
        v-else-if="activeTab === 'content'"
        :saving="isSavingConfig"
        :config-version="configVersion"
        @save="handleSaveConfig"
        @reset="handleResetConfig"
      />

      <!-- Tab: Guests & WA -->
      <AdminGuestsTab
        v-else-if="activeTab === 'guests'"
        :guests="guests"
        :saving="isAddingGuest"
        :deleting-id="deletingGuestId"
        @add-guest="handleAddGuest"
        @delete-guest="handleDeleteGuest"
      />

      <!-- Tab: RSVP -->
      <AdminRsvpTab v-else-if="activeTab === 'rsvp'" :rsvps="rsvps" />

      <!-- Tab: Wishes -->
      <AdminWishesTab
        v-else-if="activeTab === 'wishes'"
        :wishes="wishes"
        :updating-id="updatingWishId"
        @update-status="handleUpdateWishStatus"
      />

      <!-- Tab: Security -->
      <AdminSecurityTab
        v-else-if="activeTab === 'security'"
        :saving="isChangingPassword"
        @change-password="handleChangePassword"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  LayoutDashboard,
  FileEdit,
  Users,
  MailCheck,
  MessageSquareHeart,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  LogOut
} from 'lucide-vue-next'
import {
  weddingConfig,
  applyWeddingConfigOverride,
  resetWeddingConfigToDefault
} from '@/config/wedding'
import { weddingApi, isApiConfigured } from '@/services/api'
import { useToast } from '@/composables/useToast'

import AdminLogin from './AdminLogin.vue'
import AdminContentTab from './AdminContentTab.vue'
import AdminGuestsTab from './AdminGuestsTab.vue'
import AdminRsvpTab from './AdminRsvpTab.vue'
import AdminWishesTab from './AdminWishesTab.vue'
import AdminSecurityTab from './AdminSecurityTab.vue'

const SESSION_KEY = 'wedding_admin_token'
const { showToast } = useToast()

const apiConfigured = isApiConfigured()
const adminToken = ref(sessionStorage.getItem(SESSION_KEY) || '')
const isDefaultPassword = ref(false)
const isLoggingIn = ref(false)
const loginError = ref('')
const activeTab = ref('overview')

const isLoadingDashboard = ref(false)
const isSavingConfig = ref(false)
const isAddingGuest = ref(false)
const deletingGuestId = ref('')
const updatingWishId = ref('')
const isChangingPassword = ref(false)
const configVersion = ref(0)

const stats = ref({
  total_guests: 0,
  total_rsvps: 0,
  attending_rsvps: 0,
  not_attending_rsvps: 0,
  total_pax: 0,
  total_wishes: 0,
  pending_wishes: 0,
  approved_wishes: 0,
  total_visits: 0
})
const guests = ref([])
const rsvps = ref([])
const wishes = ref([])

const tabs = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'content', label: 'Edit Konten', icon: FileEdit },
  { id: 'guests', label: 'Tamu & WA', icon: Users },
  { id: 'rsvp', label: 'RSVP', icon: MailCheck },
  { id: 'wishes', label: 'Ucapan', icon: MessageSquareHeart },
  { id: 'security', label: 'Keamanan', icon: ShieldCheck }
]

const exitAdminMode = () => {
  window.location.hash = ''
}

const handleUnauthorized = () => {
  sessionStorage.removeItem(SESSION_KEY)
  adminToken.value = ''
  loginError.value = 'Sesi admin telah berakhir. Silakan login kembali.'
}

const loadDashboard = async () => {
  if (!adminToken.value) return
  isLoadingDashboard.value = true
  const res = await weddingApi.adminGetDashboard(adminToken.value)
  isLoadingDashboard.value = false

  if (!res.ok) {
    if (res.code === 'UNAUTHORIZED') {
      handleUnauthorized()
      return
    }
    showToast(res.error || 'Gagal memuat data admin.', 'error')
    return
  }

  stats.value = res.data.stats || stats.value
  guests.value = res.data.guests || []
  rsvps.value = res.data.rsvps || []
  wishes.value = res.data.wishes || []
  if (res.data.config) {
    applyWeddingConfigOverride(res.data.config)
    configVersion.value += 1
  }
}

const handleLogin = async (password) => {
  isLoggingIn.value = true
  loginError.value = ''
  const res = await weddingApi.adminLogin(password)
  isLoggingIn.value = false

  if (!res.ok) {
    loginError.value = res.error || 'Gagal masuk ke panel admin.'
    return
  }

  adminToken.value = res.data.admin_token
  isDefaultPassword.value = Boolean(res.data.is_default_password)
  sessionStorage.setItem(SESSION_KEY, adminToken.value)
  await loadDashboard()
}

const handleLogout = async () => {
  const tok = adminToken.value
  sessionStorage.removeItem(SESSION_KEY)
  adminToken.value = ''
  if (tok) {
    await weddingApi.adminLogout(tok)
  }
}

const handleSaveConfig = async (newConfig) => {
  isSavingConfig.value = true
  const res = await weddingApi.adminSaveConfig(adminToken.value, newConfig)
  isSavingConfig.value = false

  if (!res.ok) {
    if (res.code === 'UNAUTHORIZED') return handleUnauthorized()
    showToast(res.error || 'Gagal menyimpan perubahan.', 'error')
    return
  }

  applyWeddingConfigOverride(newConfig)
  configVersion.value += 1
  showToast('Perubahan undangan berhasil disimpan ke Google Sheets.', 'success')
}

const handleResetConfig = async () => {
  isSavingConfig.value = true
  const res = await weddingApi.adminResetConfig(adminToken.value)
  isSavingConfig.value = false

  if (!res.ok) {
    if (res.code === 'UNAUTHORIZED') return handleUnauthorized()
    showToast(res.error || 'Gagal mereset konfigurasi.', 'error')
    return
  }

  resetWeddingConfigToDefault()
  configVersion.value += 1
  showToast('Konfigurasi dikembalikan ke default.', 'success')
}

const handleAddGuest = async (payload) => {
  isAddingGuest.value = true
  const res = await weddingApi.adminAddGuest(adminToken.value, payload)
  isAddingGuest.value = false

  if (!res.ok) {
    if (res.code === 'UNAUTHORIZED') return handleUnauthorized()
    showToast(res.error || 'Gagal menambah tamu.', 'error')
    return
  }

  if (res.data?.guest) {
    guests.value.push(res.data.guest)
    stats.value.total_guests = guests.value.length
  }
  showToast('Tamu berhasil ditambahkan.', 'success')
}

const handleDeleteGuest = async (guestId) => {
  deletingGuestId.value = guestId
  const res = await weddingApi.adminDeleteGuest(adminToken.value, guestId)
  deletingGuestId.value = ''

  if (!res.ok) {
    if (res.code === 'UNAUTHORIZED') return handleUnauthorized()
    showToast(res.error || 'Gagal menghapus tamu.', 'error')
    return
  }

  guests.value = guests.value.filter((g) => g.guest_id !== guestId)
  stats.value.total_guests = guests.value.length
  showToast('Tamu dihapus.', 'success')
}

const handleUpdateWishStatus = async (wishId, status) => {
  updatingWishId.value = wishId
  const res = await weddingApi.adminUpdateWishStatus(adminToken.value, wishId, status)
  updatingWishId.value = ''

  if (!res.ok) {
    if (res.code === 'UNAUTHORIZED') return handleUnauthorized()
    showToast(res.error || 'Gagal memperbarui status ucapan.', 'error')
    return
  }

  const target = wishes.value.find((w) => w.wish_id === wishId)
  if (target) target.status = status
  stats.value.pending_wishes = wishes.value.filter((w) => w.status === 'PENDING').length
  stats.value.approved_wishes = wishes.value.filter((w) => w.status === 'APPROVED').length
  showToast(`Ucapan diubah menjadi ${status}.`, 'success')
}

const handleChangePassword = async ({ currentPassword, newPassword, onSuccess }) => {
  isChangingPassword.value = true
  const res = await weddingApi.adminChangePassword(adminToken.value, currentPassword, newPassword)
  isChangingPassword.value = false

  if (!res.ok) {
    if (res.code === 'UNAUTHORIZED') return handleUnauthorized()
    showToast(res.error || 'Gagal mengganti kata sandi.', 'error')
    return
  }

  isDefaultPassword.value = false
  onSuccess?.()
  showToast('Kata sandi admin berhasil diperbarui.', 'success')
}

onMounted(() => {
  if (adminToken.value) {
    loadDashboard()
  }
})
</script>
