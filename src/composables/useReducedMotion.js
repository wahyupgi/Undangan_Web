import { ref, onMounted, onUnmounted } from 'vue'

export function useReducedMotion() {
  const prefersReducedMotion = ref(false)
  const isMobile = ref(false)
  const isLowEndDevice = ref(false)

  let motionMq = null
  let mobileMq = null

  const updateFlags = () => {
    prefersReducedMotion.value = Boolean(motionMq?.matches)
    isMobile.value = Boolean(mobileMq?.matches) || window.innerWidth < 768

    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8
    const mem = typeof navigator !== 'undefined' ? navigator.deviceMemory || 8 : 8
    isLowEndDevice.value = cores <= 4 || mem <= 4
  }

  onMounted(() => {
    if (typeof window === 'undefined') return
    motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    mobileMq = window.matchMedia('(max-width: 767px)')
    updateFlags()

    motionMq.addEventListener?.('change', updateFlags)
    mobileMq.addEventListener?.('change', updateFlags)
    window.addEventListener('resize', updateFlags, { passive: true })
  })

  onUnmounted(() => {
    motionMq?.removeEventListener?.('change', updateFlags)
    mobileMq?.removeEventListener?.('change', updateFlags)
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', updateFlags)
    }
  })

  return {
    prefersReducedMotion,
    isMobile,
    isLowEndDevice
  }
}
