import { ref, watch, onMounted, onUnmounted } from 'vue'
import { getJakartaRemainingTime } from '@/utils/calendar'

export function useCountdown(targetIsoOrGetter) {
  const resolveTarget = () =>
    typeof targetIsoOrGetter === 'function' ? targetIsoOrGetter() : targetIsoOrGetter

  const remaining = ref(getJakartaRemainingTime(resolveTarget()))
  let timer = null

  const tick = () => {
    remaining.value = getJakartaRemainingTime(resolveTarget())
  }

  if (typeof targetIsoOrGetter === 'function') {
    watch(targetIsoOrGetter, tick)
  }

  onMounted(() => {
    tick()
    timer = setInterval(tick, 1000)
  })

  onUnmounted(() => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  })

  return { remaining }
}
