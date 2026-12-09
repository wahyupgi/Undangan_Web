import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

export function useToast() {
  const showToast = (message, type = 'info', duration = 3400) => {
    const id = nextId++
    toasts.value.push({ id, message, type })
    setTimeout(() => {
      dismissToast(id)
    }, duration)
  }

  const dismissToast = (id) => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return {
    toasts,
    showToast,
    dismissToast
  }
}
