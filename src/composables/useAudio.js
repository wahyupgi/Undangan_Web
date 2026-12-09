import { ref } from 'vue'
import { Howl } from 'howler'
import { weddingConfig } from '@/config/wedding'

let howlInstance = null
const isPlaying = ref(false)
const isReady = ref(false)
const hasError = ref(false)
const pausedByVideo = ref(false)

export function useAudio() {
  const ensureHowl = () => {
    if (howlInstance || !weddingConfig.features.enableMusic) return howlInstance

    howlInstance = new Howl({
      src: [weddingConfig.media.music.src],
      loop: true,
      volume: 0,
      preload: true,
      html5: false,
      onload: () => {
        isReady.value = true
      },
      onplay: () => {
        isPlaying.value = true
      },
      onpause: () => {
        isPlaying.value = false
      },
      onstop: () => {
        isPlaying.value = false
      },
      onloaderror: () => {
        hasError.value = true
      },
      onplayerror: () => {
        hasError.value = true
      }
    })
    return howlInstance
  }

  const initAndPlay = () => {
    if (!weddingConfig.features.enableMusic) return
    const sound = ensureHowl()
    if (!sound) return

    try {
      if (!sound.playing()) {
        sound.volume(0)
        sound.play()
        sound.fade(0, weddingConfig.media.music.defaultVolume ?? 0.55, 2200)
      }
    } catch {
      hasError.value = true
    }
  }

  const toggle = () => {
    if (!weddingConfig.features.enableMusic) return
    const sound = ensureHowl()
    if (!sound) return

    pausedByVideo.value = false
    if (sound.playing()) {
      sound.fade(sound.volume(), 0, 450)
      setTimeout(() => {
        if (!pausedByVideo.value && sound.playing()) {
          sound.pause()
        }
      }, 460)
    } else {
      sound.play()
      sound.fade(0, weddingConfig.media.music.defaultVolume ?? 0.55, 900)
    }
  }

  const pauseForVideo = () => {
    if (!howlInstance || !howlInstance.playing()) return
    pausedByVideo.value = true
    howlInstance.fade(howlInstance.volume(), 0, 350)
    setTimeout(() => {
      if (pausedByVideo.value && howlInstance?.playing()) {
        howlInstance.pause()
      }
    }, 360)
  }

  const resumeAfterVideo = () => {
    if (!pausedByVideo.value || !howlInstance) return
    pausedByVideo.value = false
    if (!howlInstance.playing()) {
      howlInstance.play()
      howlInstance.fade(0, weddingConfig.media.music.defaultVolume ?? 0.55, 1100)
    }
  }

  const destroyAudio = () => {
    if (howlInstance) {
      howlInstance.unload()
      howlInstance = null
    }
    isPlaying.value = false
    isReady.value = false
    pausedByVideo.value = false
  }

  return {
    isPlaying,
    isReady,
    hasError,
    pausedByVideo,
    initAndPlay,
    toggle,
    pauseForVideo,
    resumeAfterVideo,
    destroyAudio
  }
}
