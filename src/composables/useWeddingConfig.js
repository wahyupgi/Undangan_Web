import { ref } from 'vue'
import { weddingApi, isApiConfigured } from '@/services/api'
import { applyWeddingConfigOverride } from '@/config/wedding'

const isRemoteConfigLoaded = ref(false)

export function useWeddingConfig() {
  const loadRemoteConfig = async () => {
    if (!isApiConfigured()) {
      isRemoteConfigLoaded.value = true
      return false
    }

    const res = await weddingApi.getConfig()
    if (res.ok && res.data?.config) {
      applyWeddingConfigOverride(res.data.config)
      isRemoteConfigLoaded.value = true
      return true
    }

    isRemoteConfigLoaded.value = true
    return false
  }

  return {
    isRemoteConfigLoaded,
    loadRemoteConfig
  }
}
