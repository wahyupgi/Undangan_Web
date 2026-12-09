import { gsap, ScrollTrigger, shouldAnimate } from './gsapSetup'

/**
 * 1. Cinematic Split-Curtain Opening Cover transition
 */
export function animateCoverOpen(
  { rootEl, leftCurtainEl, rightCurtainEl, contentEl, sealEl },
  onComplete
) {
  if (!shouldAnimate() || !rootEl) {
    onComplete?.()
    return
  }

  const tl = gsap.timeline({
    defaults: { ease: 'power3.inOut' },
    onComplete: () => {
      onComplete?.()
    }
  })

  if (sealEl) {
    tl.to(sealEl, { scale: 1.18, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0)
  }
  if (contentEl) {
    tl.to(contentEl, { y: -28, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.05)
  }
  if (leftCurtainEl && rightCurtainEl) {
    tl.to(leftCurtainEl, { xPercent: -102, duration: 1.05, ease: 'expo.inOut' }, 0.25)
    tl.to(rightCurtainEl, { xPercent: 102, duration: 1.05, ease: 'expo.inOut' }, 0.25)
  }
  tl.to(rootEl, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 1.05)
}

/**
 * 2. Hero Multi-Layer Parallax & Staggered Mask Reveal
 */
export function animateHeroReveal(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return
  const revealItems = scopeEl.querySelectorAll('[data-hero-reveal]')
  if (!revealItems.length) return

  gsap.fromTo(
    revealItems,
    { y: 36, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 1.1,
      stagger: 0.14,
      ease: 'power3.out',
      clearProps: 'transform'
    }
  )
}

export function animateHeroParallax(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return

  const bgLayer = scopeEl.querySelector('[data-hero-bg]')
  const textLayer = scopeEl.querySelector('[data-hero-content]')

  if (bgLayer) {
    gsap.to(bgLayer, {
      yPercent: 16,
      ease: 'none',
      scrollTrigger: {
        trigger: scopeEl,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })
  }

  if (textLayer) {
    gsap.to(textLayer, {
      yPercent: -12,
      opacity: 0.2,
      ease: 'none',
      scrollTrigger: {
        trigger: scopeEl,
        start: '20% top',
        end: 'bottom top',
        scrub: true
      }
    })
  }
}

/**
 * 3. Scrubbed SVG Botanical / Monogram Path Drawing
 */
export function animateSvgDraw(svgEl, triggerEl) {
  if (!shouldAnimate() || !svgEl) return
  const paths = svgEl.querySelectorAll('path, circle, line')
  paths.forEach((path) => {
    if (typeof path.getTotalLength !== 'function') return
    const len = path.getTotalLength()
    if (!len) return
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: triggerEl || svgEl,
        start: 'top 82%',
        once: true
      }
    })
  })
}

/**
 * 4. Word-by-word Editorial Masked Text Reveal (Quote Section)
 */
export function animateWordReveal(containerEl, triggerEl) {
  if (!shouldAnimate() || !containerEl) return
  const words = containerEl.querySelectorAll('[data-word]')
  if (!words.length) return

  gsap.fromTo(
    words,
    { yPercent: 115, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      duration: 0.85,
      stagger: 0.028,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: triggerEl || containerEl,
        start: 'top 80%',
        once: true
      }
    }
  )
}

/**
 * 5. Clip-Path Curtain Image Reveal + Counter-Scale
 */
export function animateCurtainImage(wrapperEl, direction = 'up') {
  if (!shouldAnimate() || !wrapperEl) return
  const img = wrapperEl.querySelector('img, picture')
  const startClip =
    direction === 'left'
      ? 'inset(0% 100% 0% 0%)'
      : direction === 'right'
        ? 'inset(0% 0% 0% 100%)'
        : 'inset(100% 0% 0% 0%)'

  gsap.fromTo(
    wrapperEl,
    { clipPath: startClip, opacity: 0.85 },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      opacity: 1,
      duration: 1.25,
      ease: 'expo.out',
      clearProps: 'clipPath',
      scrollTrigger: {
        trigger: wrapperEl,
        start: 'top 84%',
        once: true
      }
    }
  )

  if (img) {
    gsap.fromTo(
      img,
      { scale: 1.14 },
      {
        scale: 1,
        duration: 1.35,
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: wrapperEl,
          start: 'top 84%',
          once: true
        }
      }
    )
  }
}

/**
 * 6. 3D Flip Countdown Cards Choreography
 */
export function animateFlipCountdown(cardsSelectorOrEls, triggerEl) {
  if (!shouldAnimate() || !cardsSelectorOrEls?.length) return

  gsap.fromTo(
    cardsSelectorOrEls,
    { rotateX: -65, y: 24, opacity: 0, transformPerspective: 900 },
    {
      rotateX: 0,
      y: 0,
      opacity: 1,
      duration: 0.9,
      stagger: 0.12,
      ease: 'back.out(1.2)',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: triggerEl,
        start: 'top 82%',
        once: true
      }
    }
  )
}

/**
 * 7. Architectural Arch Reveal (Wedding Event Cards)
 */
export function animateArchReveal(cardEls, triggerEl) {
  if (!shouldAnimate() || !cardEls?.length) return

  gsap.fromTo(
    cardEls,
    { y: 44, scale: 0.96, opacity: 0 },
    {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 1.0,
      stagger: 0.18,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: triggerEl,
        start: 'top 80%',
        once: true
      }
    }
  )
}

/**
 * 8. Love Story Scrubbed Vertical Timeline + Alternating Chapter Reveals
 */
export function animateStoryTimeline(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return

  const linePath = scopeEl.querySelector('[data-story-line]')
  if (linePath && typeof linePath.getTotalLength === 'function') {
    const len = linePath.getTotalLength()
    gsap.set(linePath, { strokeDasharray: len, strokeDashoffset: len })
    gsap.to(linePath, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: scopeEl,
        start: 'top 65%',
        end: 'bottom 75%',
        scrub: 0.6
      }
    })
  }

  const chapters = scopeEl.querySelectorAll('[data-story-chapter]')
  chapters.forEach((chapter, idx) => {
    const xOffset = idx % 2 === 0 ? -24 : 24
    gsap.fromTo(
      chapter,
      { x: xOffset, y: 24, opacity: 0 },
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: chapter,
          start: 'top 82%',
          once: true
        }
      }
    )
  })
}

/**
 * 9. Desktop Horizontal Scroll Gallery Showcase (progressive enhancement, zero wheel hijacking)
 */
export function animateHorizontalShowcase(wrapperEl, trackEl) {
  if (!shouldAnimate() || !wrapperEl || !trackEl) return

  const mm = ScrollTrigger.matchMedia({
    '(min-width: 1024px)': () => {
      const getScrollAmount = () => -(trackEl.scrollWidth - wrapperEl.clientWidth)
      if (getScrollAmount() >= 0) return undefined

      const tween = gsap.to(trackEl, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapperEl,
          start: 'top 16%',
          end: () => `+=${Math.max(400, trackEl.scrollWidth - wrapperEl.clientWidth)}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true
        }
      })

      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    }
  })

  return mm
}

/**
 * 10. Cinema Letterbox Retract Reveal (Video Section)
 */
export function animateLetterboxVideo(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return
  const topBar = scopeEl.querySelector('[data-letterbox-top]')
  const bottomBar = scopeEl.querySelector('[data-letterbox-bottom]')

  if (topBar && bottomBar) {
    gsap.to([topBar, bottomBar], {
      scaleY: 0,
      duration: 1.05,
      ease: 'expo.inOut',
      scrollTrigger: {
        trigger: scopeEl,
        start: 'top 78%',
        once: true
      }
    })
  }
}

/**
 * 11. Closing Section Aperture Pull-back
 */
export function animateClosingAperture(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return
  const bg = scopeEl.querySelector('[data-closing-bg]')
  const items = scopeEl.querySelectorAll('[data-closing-reveal]')

  if (bg) {
    gsap.fromTo(
      bg,
      { scale: 1.15 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.7
        }
      }
    )
  }

  if (items.length) {
    gsap.fromTo(
      items,
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.0,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top 72%',
          once: true
        }
      }
    )
  }
}
