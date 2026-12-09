import { describe, it, expect, afterEach } from 'vitest'
import {
  weddingConfig,
  defaultWeddingConfig,
  applyWeddingConfigOverride,
  resetWeddingConfigToDefault
} from '@/config/wedding'
import { normalizeImageUrl, isDirectImageSrc } from '@/utils/media'

describe('weddingConfig reactivity & media URL helpers', () => {
  afterEach(() => {
    resetWeddingConfigToDefault()
  })

  it('merges partial remote config overrides while preserving untouched nested defaults', () => {
    applyWeddingConfigOverride({
      couple: {
        displayTitle: 'Bagas & Clarissa',
        bride: { shortName: 'Clarissa' }
      },
      features: {
        enableVideo: false
      }
    })

    expect(weddingConfig.couple.displayTitle).toBe('Bagas & Clarissa')
    expect(weddingConfig.couple.bride.shortName).toBe('Clarissa')
    expect(weddingConfig.couple.groom.shortName).toBe(defaultWeddingConfig.couple.groom.shortName)
    expect(weddingConfig.features.enableVideo).toBe(false)
    expect(weddingConfig.features.enableRsvp).toBe(true)

    resetWeddingConfigToDefault()
    expect(weddingConfig.couple.displayTitle).toBe(defaultWeddingConfig.couple.displayTitle)
    expect(weddingConfig.features.enableVideo).toBe(true)
  })

  it('normalizes Google Drive sharing links into direct image URLs', () => {
    expect(
      normalizeImageUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view?usp=sharing')
    ).toBe('https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrStUvWx')

    expect(
      normalizeImageUrl('https://drive.google.com/open?id=9ZyXwVuTsRqPoNmLk')
    ).toBe('https://lh3.googleusercontent.com/d/9ZyXwVuTsRqPoNmLk')

    expect(isDirectImageSrc('https://drive.google.com/file/d/12345/view')).toBe(true)
    expect(isDirectImageSrc('/images/couple/hero')).toBe(false)
    expect(isDirectImageSrc('/images/decorations/gift-qr.svg')).toBe(true)
  })
})
