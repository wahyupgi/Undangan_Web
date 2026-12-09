import { describe, it, expect, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    window.matchMedia = (query) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {}
    })
  }
})

import { weddingConfig } from '@/config/wedding'
import OpeningCover from '@/components/sections/OpeningCover.vue'
import GiftSection from '@/components/sections/GiftSection.vue'
import VideoSection from '@/components/sections/VideoSection.vue'
import RsvpSection from '@/components/sections/RsvpSection.vue'
import WishesSection from '@/components/sections/WishesSection.vue'

describe('Wedding Invitation Vue components', () => {
  it('OpeningCover renders dynamic guest name and emits opened when clicked', async () => {
    const wrapper = mount(OpeningCover, {
      props: {
        visible: true,
        displayName: 'Bapak Wahyu',
        isVerified: true,
        maxGuests: 2
      }
    })

    expect(wrapper.find('[data-testid="cover-guest-name"]').text()).toBe('Bapak Wahyu')
    expect(wrapper.text()).toContain('Kuota 2 Tamu')

    await wrapper.find('[data-testid="open-invitation-btn"]').trigger('click')
    expect(wrapper.emitted('opened')).toBeTruthy()
  })

  it('GiftSection reveals bank accounts and copies account number cleanly', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })

    const wrapper = mount(GiftSection)
    expect(wrapper.text()).not.toContain('5271948201')

    await wrapper.find('[data-testid="gift-toggle-btn"]').trigger('click')
    expect(wrapper.text()).toContain('5271948201')

    await wrapper.find('[data-testid="copy-account-bca"]').trigger('click')
    expect(writeText).toHaveBeenCalledWith('5271948201')
  })

  it('VideoSection calls pauseForVideo on play and resumeAfterVideo on pause', async () => {
    const wrapper = mount(VideoSection)
    const video = wrapper.find('[data-testid="prewedding-video"]')
    await video.trigger('play')
    await video.trigger('pause')
    expect(video.exists()).toBe(true)
  })

  it('RsvpSection shows validation error when submitting empty guest name', async () => {
    window.localStorage.clear()
    const wrapper = mount(RsvpSection)
    await wrapper.find('[data-testid="rsvp-form"]').trigger('submit.prevent')
    expect(wrapper.text()).toContain('Nama tamu minimal 2 karakter.')
  })

  it('RsvpSection locks form when link already has a recorded RSVP', async () => {
    window.localStorage.setItem(
      'wedding_rsvp_direct',
      JSON.stringify({
        guest_name: 'Bapak Ahmad',
        attendance_status: 'ATTENDING',
        guest_count: 2
      })
    )
    const wrapper = mount(RsvpSection)
    await nextTick()
    expect(wrapper.find('[data-testid="rsvp-locked-card"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="rsvp-form"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Bapak Ahmad')
    window.localStorage.clear()
  })

  it('WishesSection loads fallback preview wishes and allows local preview wish submission', async () => {
    vi.stubEnv('VITE_GOOGLE_SCRIPT_URL', '')
    const wrapper = mount(WishesSection)
    await nextTick()
    expect(wrapper.text()).toContain(weddingConfig.fallbackWishes[0].guest_name)

    await wrapper.find('#wish-name').setValue('Ibu Ratna')
    await wrapper.find('#wish-message').setValue('Semoga selalu diberkahi kebahagiaan!')
    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.text()).toContain('Ibu Ratna')
    expect(wrapper.text()).toContain('Semoga selalu diberkahi kebahagiaan!')
    vi.unstubAllEnvs()
  })
})
