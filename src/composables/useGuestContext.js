import { ref, computed } from 'vue'
import { weddingApi, isApiConfigured } from '@/services/api'
import { sanitizeUrlParam, sanitizeToken } from '@/utils/sanitize'

const rawToParam = ref('')
const token = ref('')
const verifiedGuest = ref(null)
const existingRsvp = ref(null)
const isLoadingGuest = ref(false)
const tokenError = ref('')
let initialized = false

export function useGuestContext() {
  const displayName = computed(() => {
    if (verifiedGuest.value?.guest_name) {
      return verifiedGuest.value.guest_name
    }
    if (rawToParam.value) {
      return rawToParam.value
    }
    return 'Tamu Undangan Terhormat'
  })

  const maxGuests = computed(() => {
    return verifiedGuest.value?.max_guests ? Number(verifiedGuest.value.max_guests) : 2
  })

  const isVerified = computed(() => Boolean(verifiedGuest.value?.guest_id))

  const lookupToken = async (candidateToken) => {
    const clean = sanitizeToken(candidateToken)
    if (!clean) {
      tokenError.value = 'Token undangan tidak valid.'
      return false
    }

    token.value = clean
    tokenError.value = ''

    if (!isApiConfigured()) {
      tokenError.value =
        'Mode pratinjau aktif: endpoint Google Apps Script belum diatur untuk verifikasi token.'
      return false
    }

    isLoadingGuest.value = true
    const res = await weddingApi.getGuest(clean)
    isLoadingGuest.value = false

    if (res.ok && res.data?.guest) {
      verifiedGuest.value = res.data.guest
      existingRsvp.value = res.data.rsvp || null
      tokenError.value = ''
      return true
    }

    verifiedGuest.value = null
    existingRsvp.value = null
    tokenError.value = res.error || 'Token undangan tidak ditemukan.'
    return false
  }

  const initFromUrl = async () => {
    if (initialized || typeof window === 'undefined') return
    initialized = true

    const params = new URLSearchParams(window.location.search)
    rawToParam.value = sanitizeUrlParam(params.get('to') || '', 80)
    const guestToken = sanitizeToken(params.get('guest') || '')

    if (guestToken) {
      await lookupToken(guestToken)
    }
  }

  const setExistingRsvp = (rsvpRecord) => {
    existingRsvp.value = rsvpRecord
  }

  return {
    displayName,
    rawToParam,
    token,
    verifiedGuest,
    existingRsvp,
    maxGuests,
    isVerified,
    isLoadingGuest,
    tokenError,
    initFromUrl,
    lookupToken,
    setExistingRsvp
  }
}
