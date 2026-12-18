import { gsap, ScrollTrigger, shouldAnimate } from './gsapSetup'

/**
 * 1a. Cinematic Opening Cover Staggered Entrance
 */
export function animateCoverEntrance({ rootEl, sealEl, contentEl, hairlineEl, cardEl, buttonEl }) {
  if (!shouldAnimate() || !rootEl) return

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })

  if (sealEl) {
    tl.fromTo(
      sealEl,
      { scale: 0.72, rotate: -14, opacity: 0 },
      { scale: 1, rotate: 0, opacity: 1, duration: 1.05, ease: 'back.out(1.4)', clearProps: 'transform,opacity' },
      0.08
    )
  }

  const typoEls = contentEl?.querySelectorAll('[data-cover-typo]')
  if (typoEls?.length) {
    tl.fromTo(
      typoEls,
      { y: 26, opacity: 0, filter: 'blur(6px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.95,
        stagger: 0.1,
        clearProps: 'transform,opacity,filter'
      },
      0.22
    )
  }

  if (hairlineEl) {
    tl.fromTo(
      hairlineEl,
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.85, transformOrigin: 'center center', clearProps: 'transform,opacity' },
      0.42
    )
  }

  if (cardEl) {
    tl.fromTo(
      cardEl,
      { y: 24, scale: 0.96, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.9, clearProps: 'transform,opacity' },
      0.52
    )
  }

  if (buttonEl) {
    tl.fromTo(
      buttonEl,
      { y: 18, scale: 0.94, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.85, ease: 'back.out(1.3)', clearProps: 'transform,opacity' },
      0.66
    )
  }
}

/**
 * 1b. Cinematic Split-Curtain Opening Cover Transition
 */
export function animateCoverOpen(
  { rootEl, leftCurtainEl, rightCurtainEl, contentEl, sealEl, seamEl, flashEl },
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

  if (seamEl) {
    tl.fromTo(
      seamEl,
      { scaleY: 0, opacity: 0 },
      { scaleY: 1, opacity: 1, duration: 0.36, ease: 'power2.out', transformOrigin: 'center center' },
      0
    )
  }

  if (sealEl) {
    tl.to(sealEl, { scale: 1.24, rotate: 12, opacity: 0, duration: 0.48, ease: 'power2.in' }, 0.02)
  }

  if (flashEl) {
    tl.fromTo(
      flashEl,
      { scale: 0.5, opacity: 0 },
      { scale: 1.5, opacity: 0.85, duration: 0.34, ease: 'power2.out' },
      0.1
    ).to(flashEl, { opacity: 0, duration: 0.5, ease: 'power1.out' }, 0.44)
  }

  if (contentEl) {
    tl.to(
      contentEl,
      { y: -34, scale: 0.97, opacity: 0, filter: 'blur(6px)', duration: 0.52, ease: 'power2.in' },
      0.06
    )
  }

  if (leftCurtainEl && rightCurtainEl) {
    const leftImg = leftCurtainEl.querySelector('img, picture')
    const rightImg = rightCurtainEl.querySelector('img, picture')

    tl.to(leftCurtainEl, { xPercent: -104, duration: 1.15, ease: 'expo.inOut' }, 0.26)
    tl.to(rightCurtainEl, { xPercent: 104, duration: 1.15, ease: 'expo.inOut' }, 0.26)

    if (leftImg && rightImg) {
      tl.to([leftImg, rightImg], { scale: 1.12, duration: 1.15, ease: 'expo.inOut' }, 0.26)
    }
  }

  if (seamEl) {
    tl.to(seamEl, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 0.46)
  }

  tl.to(rootEl, { opacity: 0, duration: 0.38, ease: 'power1.out' }, 1.08)
}

/**
 * 2. Hero Multi-Layer Parallax & Staggered Mask Reveal
 */
export function animateHeroReveal(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return

  const bgLayer = scopeEl.querySelector('[data-hero-bg]')
  const lineEl = scopeEl.querySelector('[data-hero-line]')
  const revealItems = scopeEl.querySelectorAll('[data-hero-reveal]')
  const heroChars = scopeEl.querySelectorAll('[data-hero-char]')
  const ampEl = scopeEl.querySelector('[data-hero-amp]')

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })

  if (bgLayer) {
    tl.fromTo(
      bgLayer,
      { scale: 1.1 },
      { scale: 1, duration: 1.7, ease: 'expo.out', clearProps: 'transform' },
      0
    )
  }

  if (lineEl) {
    tl.fromTo(
      lineEl,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.85, transformOrigin: 'left center', clearProps: 'transform' },
      0.1
    )
  }

  if (revealItems.length) {
    tl.fromTo(
      revealItems,
      { y: 44, opacity: 0, filter: 'blur(6px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 1.15,
        stagger: 0.13,
        clearProps: 'transform,opacity,filter'
      },
      0.14
    )
  }

  if (heroChars.length) {
    tl.fromTo(
      heroChars,
      { yPercent: 115, rotateZ: 4, opacity: 0 },
      {
        yPercent: 0,
        rotateZ: 0,
        opacity: 1,
        duration: 0.95,
        stagger: 0.04,
        ease: 'expo.out',
        clearProps: 'transform,opacity'
      },
      0.24
    )
  }

  if (ampEl) {
    tl.fromTo(
      ampEl,
      { scale: 0.65, rotate: -10, opacity: 0 },
      { scale: 1, rotate: 0, opacity: 1, duration: 0.95, ease: 'back.out(1.6)', clearProps: 'transform,opacity' },
      0.38
    )
  }
}

export function animateHeroParallax(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return

  const bgLayer = scopeEl.querySelector('[data-hero-bg]')
  const textLayer = scopeEl.querySelector('[data-hero-content]')
  const orbLayer = scopeEl.querySelector('[data-hero-orb]')
  const floralLayer = scopeEl.querySelector('[data-hero-floral]')

  if (bgLayer) {
    gsap.to(bgLayer, {
      yPercent: 18,
      scale: 1.06,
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
      yPercent: -14,
      opacity: 0.12,
      scale: 0.97,
      ease: 'none',
      scrollTrigger: {
        trigger: scopeEl,
        start: '18% top',
        end: 'bottom top',
        scrub: true
      }
    })
  }

  if (orbLayer) {
    gsap.to(orbLayer, {
      yPercent: -22,
      xPercent: 8,
      ease: 'none',
      scrollTrigger: {
        trigger: scopeEl,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })
  }

  if (floralLayer) {
    gsap.to(floralLayer, {
      yPercent: -18,
      rotate: 186,
      ease: 'none',
      scrollTrigger: {
        trigger: scopeEl,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })
  }
}

/**
 * 2b. Reusable Editorial Section Heading Reveal
 */
export function animateSectionHeading(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return

  const lines = scopeEl.querySelectorAll('[data-heading-line]')
  const eyebrow = scopeEl.querySelector('[data-heading-eyebrow]')
  const title = scopeEl.querySelector('[data-heading-title]')
  const subtitle = scopeEl.querySelector('[data-heading-subtitle]')

  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' },
    scrollTrigger: {
      trigger: scopeEl,
      start: 'top 86%',
      once: true
    }
  })

  if (lines.length) {
    tl.fromTo(
      lines,
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.75, clearProps: 'transform,opacity' },
      0
    )
  }

  if (eyebrow) {
    tl.fromTo(
      eyebrow,
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, clearProps: 'transform,opacity' },
      0.06
    )
  }

  if (title) {
    tl.fromTo(
      title,
      { y: 38, opacity: 0, filter: 'blur(5px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.0, clearProps: 'transform,opacity,filter' },
      0.14
    )
  }

  if (subtitle) {
    tl.fromTo(
      subtitle,
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, clearProps: 'transform,opacity' },
      0.26
    )
  }
}

/**
 * 3. Scrubbed SVG Botanical / Monogram Path Drawing
 */
export function animateSvgDraw(svgEl, triggerEl) {
  if (!shouldAnimate() || !svgEl) return
  const paths = svgEl.querySelectorAll('path, line')
  const circles = svgEl.querySelectorAll('circle')

  const strokeTargets = []
  paths.forEach((path) => {
    if (typeof path.getTotalLength !== 'function') return
    const len = path.getTotalLength()
    if (!len) return
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    strokeTargets.push(path)
  })

  if (strokeTargets.length) {
    gsap.to(strokeTargets, {
      strokeDashoffset: 0,
      duration: 1.35,
      stagger: 0.08,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: triggerEl || svgEl,
        start: 'top 84%',
        once: true
      }
    })
  }

  if (circles.length) {
    gsap.fromTo(
      circles,
      { scale: 0, opacity: 0, transformOrigin: 'center center' },
      {
        scale: 1,
        opacity: 1,
        duration: 0.7,
        ease: 'back.out(2)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: triggerEl || svgEl,
          start: 'top 84%',
          once: true
        }
      }
    )
  }
}

/**
 * 4. Word-by-word Editorial Masked Text Reveal (Quote Section)
 */
export function animateWordReveal(containerEl, triggerEl, scopeEl) {
  if (!shouldAnimate() || !containerEl) return
  const words = containerEl.querySelectorAll('[data-word]')
  const host = scopeEl || triggerEl || containerEl

  if (words.length) {
    gsap.fromTo(
      words,
      { yPercent: 120, rotateZ: 2.2, opacity: 0 },
      {
        yPercent: 0,
        rotateZ: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.025,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: triggerEl || containerEl,
          start: 'top 82%',
          once: true
        }
      }
    )

    gsap.fromTo(
      words,
      { color: 'rgba(111, 88, 70, 0.56)' },
      {
        color: '#2B211A',
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: containerEl,
          start: 'top 78%',
          end: 'center 42%',
          scrub: 0.5
        }
      }
    )
  }

  const fadeEls = host.querySelectorAll('[data-quote-fade]')
  if (fadeEls.length) {
    gsap.fromTo(
      fadeEls,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: host,
          start: 'top 82%',
          once: true
        }
      }
    )
  }

  const threadEl = host.querySelector('[data-quote-thread]')
  if (threadEl) {
    gsap.fromTo(
      threadEl,
      { scaleY: 0 },
      {
        scaleY: 1,
        duration: 0.9,
        transformOrigin: 'top center',
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: threadEl,
          start: 'top 90%',
          once: true
        }
      }
    )
  }

  const watermarkEl = host.querySelector('[data-quote-watermark]')
  if (watermarkEl) {
    gsap.fromTo(
      watermarkEl,
      { yPercent: -16 },
      {
        yPercent: 16,
        ease: 'none',
        scrollTrigger: {
          trigger: host,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6
        }
      }
    )
  }
}

/**
 * 5. Clip-Path Curtain Image Reveal + Counter-Scale + Sheen Sweep + Depth Parallax
 */
export function animateCurtainImage(wrapperEl, direction = 'up') {
  if (!shouldAnimate() || !wrapperEl) return
  const img = wrapperEl.querySelector('img, picture')
  const sheen = wrapperEl.querySelector('[data-curtain-sheen]')
  const parallaxInner = wrapperEl.querySelector('[data-parallax-img]')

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
      duration: 1.3,
      ease: 'expo.out',
      clearProps: 'clipPath,opacity',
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
      { scale: 1.18 },
      {
        scale: 1,
        duration: 1.45,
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

  if (sheen) {
    gsap.fromTo(
      sheen,
      { xPercent: -120, opacity: 0 },
      {
        xPercent: 140,
        opacity: 1,
        duration: 1.15,
        delay: 0.15,
        ease: 'power2.inOut',
        onComplete: () => {
          gsap.set(sheen, { opacity: 0 })
        },
        scrollTrigger: {
          trigger: wrapperEl,
          start: 'top 84%',
          once: true
        }
      }
    )
  }

  if (parallaxInner) {
    gsap.fromTo(
      parallaxInner,
      { yPercent: -4 },
      {
        yPercent: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapperEl,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6
        }
      }
    )
  }
}

/**
 * 5b. Couple Bio & Ornamental Ampersand Choreography
 */
export function animateCoupleDetails(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return

  const infoBlocks = scopeEl.querySelectorAll('[data-couple-info]')
  infoBlocks.forEach((block) => {
    const items = block.children
    if (!items.length) return
    gsap.fromTo(
      items,
      { y: 24, opacity: 0, filter: 'blur(4px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.85,
        stagger: 0.08,
        ease: 'expo.out',
        clearProps: 'transform,opacity,filter',
        scrollTrigger: {
          trigger: block,
          start: 'top 85%',
          once: true
        }
      }
    )
  })

  const ampWrap = scopeEl.querySelector('[data-couple-amp]')
  if (ampWrap) {
    const ampLines = ampWrap.querySelectorAll('[data-amp-line]')
    const ampGlyph = ampWrap.querySelector('[data-amp-glyph]')

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ampWrap,
        start: 'top 85%',
        once: true
      }
    })

    if (ampLines.length) {
      tl.fromTo(
        ampLines,
        { scaleY: 0, opacity: 0 },
        { scaleY: 1, opacity: 1, duration: 0.85, ease: 'expo.out', clearProps: 'transform,opacity' },
        0
      )
    }

    if (ampGlyph) {
      tl.fromTo(
        ampGlyph,
        { scale: 0.6, rotate: -14, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.95, ease: 'back.out(1.5)', clearProps: 'transform,opacity' },
        0.15
      )
    }
  }
}

/**
 * 6. 3D Flip Countdown Cards Choreography
 */
export function animateFlipCountdown(cardsSelectorOrEls, triggerEl, ctaEl) {
  if (!shouldAnimate() || !cardsSelectorOrEls?.length) return

  gsap.fromTo(
    cardsSelectorOrEls,
    { rotateX: -72, y: 36, scale: 0.92, opacity: 0, transformPerspective: 1000 },
    {
      rotateX: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.95,
      stagger: 0.11,
      ease: 'back.out(1.35)',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: triggerEl,
        start: 'top 82%',
        once: true
      }
    }
  )

  if (ctaEl) {
    gsap.fromTo(
      ctaEl,
      { y: 22, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        delay: 0.32,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top 82%',
          once: true
        }
      }
    )
  }
}

/**
 * 7. Architectural Arch Reveal (Wedding Event Cards)
 */
export function animateArchReveal(cardEls, triggerEl, sidebarEl) {
  if (!shouldAnimate() || !cardEls?.length) return

  gsap.fromTo(
    cardEls,
    { rotateX: 10, y: 56, scale: 0.95, opacity: 0, transformPerspective: 1000 },
    {
      rotateX: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 1.05,
      stagger: 0.18,
      ease: 'expo.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: triggerEl,
        start: 'top 82%',
        once: true
      }
    }
  )

  cardEls.forEach((card, idx) => {
    const icon = card.querySelector('[data-arch-icon]')
    const line = card.querySelector('[data-arch-line]')

    if (icon) {
      gsap.fromTo(
        icon,
        { scale: 0.6, rotate: -15, opacity: 0 },
        {
          scale: 1,
          rotate: 0,
          opacity: 1,
          duration: 0.75,
          delay: 0.18 + idx * 0.15,
          ease: 'back.out(1.7)',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top 82%',
            once: true
          }
        }
      )
    }

    if (line) {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.85,
          delay: 0.24 + idx * 0.15,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top 82%',
            once: true
          }
        }
      )
    }
  })

  if (sidebarEl) {
    gsap.fromTo(
      sidebarEl,
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        delay: 0.18,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sidebarEl,
          start: 'top 86%',
          once: true
        }
      }
    )
  }
}

/**
 * 8. Love Story Scrubbed Vertical Timeline + Alternating Chapter Reveals
 */
export function animateStoryTimeline(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return

  const linePath = scopeEl.querySelector('[data-story-line]')
  const travelerOrb = scopeEl.querySelector('[data-story-orb]')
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
        scrub: 0.5
      }
    })
  }

  if (travelerOrb) {
    gsap.fromTo(
      travelerOrb,
      { top: '0%', opacity: 0 },
      {
        top: '100%',
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top 65%',
          end: 'bottom 75%',
          scrub: 0.5
        }
      }
    )
  }

  const chapters = scopeEl.querySelectorAll('[data-story-chapter]')
  chapters.forEach((chapter, idx) => {
    const node = chapter.querySelector('[data-story-node]')
    const photo = chapter.querySelector('[data-story-photo]')
    const textWrap = chapter.querySelector('[data-story-text]')
    const xOffset = idx % 2 === 0 ? -28 : 28

    if (node) {
      gsap.fromTo(
        node,
        { scale: 0.4, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.7,
          ease: 'back.out(2)',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: chapter,
            start: 'top 76%',
            once: true,
            onEnter: () => node.classList.add('is-lit')
          }
        }
      )
    }

    if (photo) {
      animateCurtainImage(photo, idx % 2 === 0 ? 'left' : 'right')
    }

    if (textWrap) {
      const children = textWrap.children
      gsap.fromTo(
        children.length ? children : textWrap,
        { x: xOffset, y: 20, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.09,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: chapter,
            start: 'top 80%',
            once: true
          }
        }
      )
    } else {
      gsap.fromTo(
        chapter,
        { x: xOffset, y: 24, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: chapter,
            start: 'top 82%',
            once: true
          }
        }
      )
    }
  })
}

/**
 * 9. Desktop Horizontal Scroll Gallery Showcase with Velocity Skew & Counter-Parallax
 */
export function animateHorizontalShowcase(wrapperEl, trackEl) {
  if (!shouldAnimate() || !wrapperEl || !trackEl) return

  const mm = ScrollTrigger.matchMedia({
    '(min-width: 1024px)': () => {
      const getScrollAmount = () => -(trackEl.scrollWidth - wrapperEl.clientWidth)
      if (getScrollAmount() >= 0) return undefined

      const cards = trackEl.querySelectorAll('[data-h-card]')
      const imgs = trackEl.querySelectorAll('[data-h-img]')
      const progressBar = wrapperEl.querySelector('[data-h-progress]')
      const skewTo = cards.length
        ? gsap.quickTo(cards, 'skewX', { duration: 0.45, ease: 'power3.out' })
        : null

      const tween = gsap.to(trackEl, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapperEl,
          start: 'top 14%',
          end: () => `+=${Math.max(420, trackEl.scrollWidth - wrapperEl.clientWidth)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBar) {
              gsap.set(progressBar, { scaleX: self.progress })
            }
            if (!skewTo) return
            const velocity = self.getVelocity() / 420
            const clamped = Math.max(-2.8, Math.min(2.8, velocity))
            skewTo(clamped)
          },
          onScrubComplete: () => {
            skewTo?.(0)
          }
        }
      })

      let imgTween = null
      if (imgs.length) {
        imgTween = gsap.fromTo(
          imgs,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapperEl,
              start: 'top 14%',
              end: () => `+=${Math.max(420, trackEl.scrollWidth - wrapperEl.clientWidth)}`,
              scrub: 0.85
            }
          }
        )
      }

      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        imgTween?.scrollTrigger?.kill()
        imgTween?.kill()
      }
    }
  })

  return mm
}

/**
 * 10. Cinema Letterbox Retract Reveal + Frame Unfold (Video Section)
 */
export function animateLetterboxVideo(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return
  const topBar = scopeEl.querySelector('[data-letterbox-top]')
  const bottomBar = scopeEl.querySelector('[data-letterbox-bottom]')
  const frameEl = scopeEl.querySelector('[data-video-frame]')

  if (frameEl) {
    gsap.fromTo(
      frameEl,
      { scale: 0.94, opacity: 0.7 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top 80%',
          once: true
        }
      }
    )
  }

  if (topBar && bottomBar) {
    gsap.to([topBar, bottomBar], {
      scaleY: 0,
      duration: 1.1,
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
 * 10b. Reusable Luxury Card Reveal (RSVP, Wishes, Gift)
 */
export function animateCardReveal(els, triggerEl) {
  if (!shouldAnimate() || !els?.length) return

  gsap.fromTo(
    els,
    { y: 44, scale: 0.97, opacity: 0, filter: 'blur(4px)' },
    {
      y: 0,
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.95,
      stagger: 0.14,
      ease: 'expo.out',
      clearProps: 'transform,opacity,filter',
      scrollTrigger: {
        trigger: triggerEl || els[0],
        start: 'top 84%',
        once: true
      }
    }
  )
}

/**
 * 11. Closing Section Aperture Pull-back
 */
export function animateClosingAperture(scopeEl) {
  if (!shouldAnimate() || !scopeEl) return
  const bg = scopeEl.querySelector('[data-closing-bg]')
  const line = scopeEl.querySelector('[data-closing-line]')
  const items = scopeEl.querySelectorAll('[data-closing-reveal]')

  if (bg) {
    gsap.fromTo(
      bg,
      { scale: 1.18, yPercent: -4 },
      {
        scale: 1,
        yPercent: 4,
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

  if (line) {
    gsap.fromTo(
      line,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 1.0,
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top 72%',
          once: true
        }
      }
    )
  }

  if (items.length) {
    gsap.fromTo(
      items,
      { y: 30, opacity: 0, filter: 'blur(5px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 1.05,
        stagger: 0.13,
        ease: 'expo.out',
        clearProps: 'transform,opacity,filter',
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top 72%',
          once: true
        }
      }
    )
  }

  ScrollTrigger.create({
    trigger: scopeEl,
    start: 'top 60%',
    once: true,
    onEnter: () => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('wedding:celebrate', { detail: { amount: 28 } }))
      }
    }
  })
}
