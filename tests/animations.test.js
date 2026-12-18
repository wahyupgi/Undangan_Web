import { describe, it, expect, vi, beforeEach } from 'vitest'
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

import { PetalsEngine } from '@/animations/petalsEngine'
import { useTilt3D } from '@/composables/useTilt3D'
import EditorialMarquee from '@/components/ui/EditorialMarquee.vue'
import FloatingNav from '@/components/layout/FloatingNav.vue'
import {
  animateCoverOpen,
  animateCoverEntrance,
  animateSectionHeading,
  animateCardReveal
} from '@/animations/choreographies'

describe('Animation system & reduced-motion guards', () => {
  beforeEach(() => {
    window.matchMedia = (query) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {}
    })
  })

  it('animateCoverOpen invokes onComplete immediately when reduced motion is active', () => {
    const onComplete = vi.fn()
    const rootEl = document.createElement('div')
    animateCoverOpen({ rootEl }, onComplete)
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('choreography helpers safely no-op when reduced motion is active', () => {
    const el = document.createElement('div')
    expect(() => animateCoverEntrance({ rootEl: el })).not.toThrow()
    expect(() => animateSectionHeading(el)).not.toThrow()
    expect(() => animateCardReveal([el], el)).not.toThrow()
  })

  it('PetalsEngine seeds petal, bokeh, and stardust particles and handles bursts cleanly', () => {
    const mockCtx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      bezierCurveTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      createLinearGradient: () => ({ addColorStop: vi.fn() }),
      createRadialGradient: () => ({ addColorStop: vi.fn() })
    }
    const fakeCanvas = {
      style: {},
      getContext: () => mockCtx
    }

    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1))
    vi.stubGlobal('cancelAnimationFrame', vi.fn())

    const engine = new PetalsEngine(fakeCanvas, { count: 12 })
    engine.start()
    expect(engine.particles.length).toBe(12)
    expect(engine.particles.some((p) => p.kind === 'petal')).toBe(true)
    expect(engine.particles.some((p) => p.kind === 'bokeh')).toBe(true)
    expect(engine.particles.some((p) => p.kind === 'stardust')).toBe(true)

    engine.burst(100, 100, 10)
    expect(engine.burstParticles.length).toBe(10)

    engine.destroy()
    expect(engine.running).toBe(false)
    expect(engine.burstParticles.length).toBe(0)

    vi.unstubAllGlobals()
  })

  it('useTilt3D respects reduced-motion and applies/resets 3D transform cleanly when motion is allowed', () => {
    const { onTiltMove, onTiltLeave } = useTilt3D({ maxTilt: 8, scale: 1.02 })
    const el = document.createElement('div')
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 })

    // Reduced motion active in beforeEach: should skip setting transform
    onTiltMove({ currentTarget: el, clientX: 150, clientY: 25, pointerType: 'mouse' })
    expect(el.style.transform).toBe('')

    // Motion allowed: should set 3D perspective transform and reset on leave
    window.matchMedia = () => ({ matches: false })
    onTiltMove({ currentTarget: el, clientX: 150, clientY: 25, pointerType: 'mouse' })
    expect(el.style.transform).toContain('perspective(1000px)')
    expect(el.style.getPropertyValue('--glare-o')).toBe('1')

    onTiltLeave({ currentTarget: el })
    expect(el.style.transform).toContain('rotateX(0deg)')
    expect(el.style.getPropertyValue('--glare-o')).toBe('0')
  })

  it('EditorialMarquee and FloatingNav mount cleanly without errors', () => {
    const marquee = mount(EditorialMarquee)
    expect(marquee.text()).toContain('Two Souls, One Timeless Promise')

    const nav = mount(FloatingNav)
    expect(nav.find('nav').exists()).toBe(true)
    expect(nav.text()).toContain('Home')
    expect(nav.text()).toContain('RSVP')
  })
})
