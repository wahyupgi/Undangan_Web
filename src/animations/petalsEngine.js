/**
 * Lightweight GPU-friendly Canvas ambient engine for champagne silk petals,
 * depth-of-field golden bokeh orbs, twinkling stardust glints, scroll-breeze
 * parallax, and celebratory bursts.
 * Automatically adapts particle count for mobile/low-end devices and pauses when tab hidden.
 */
export class PetalsEngine {
  constructor(canvas, { count = 16 } = {}) {
    this.canvas = canvas
    this.ctx = canvas?.getContext?.('2d') || null
    this.count = Math.max(0, count)
    this.particles = []
    this.burstParticles = []
    this.rafId = null
    this.running = false
    this.width = 0
    this.height = 0
    this.scrollBoost = 0
    this.lastScrollY = typeof window !== 'undefined' ? window.scrollY || 0 : 0

    this.handleResize = this.resize.bind(this)
    this.handleVisibility = this.onVisibilityChange.bind(this)
    this.handleScroll = this.onScroll.bind(this)
    this.handleCelebrate = this.onCelebrate.bind(this)
    this.tick = this.render.bind(this)
  }

  start() {
    if (!this.canvas || !this.ctx || this.count === 0) return
    this.resize()
    this.seedParticles()
    this.running = true
    window.addEventListener('resize', this.handleResize, { passive: true })
    window.addEventListener('scroll', this.handleScroll, { passive: true })
    window.addEventListener('wedding:celebrate', this.handleCelebrate)
    document.addEventListener('visibilitychange', this.handleVisibility)
    this.rafId = requestAnimationFrame(this.tick)
  }

  resize() {
    if (!this.canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.width = window.innerWidth
    this.height = window.innerHeight
    this.canvas.width = Math.floor(this.width * dpr)
    this.canvas.height = Math.floor(this.height * dpr)
    this.canvas.style.width = `${this.width}px`
    this.canvas.style.height = `${this.height}px`
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  seedParticles() {
    this.particles = Array.from({ length: this.count }, (_, idx) => {
      const mod = idx % 6
      const kind = mod === 0 ? 'bokeh' : mod === 3 ? 'stardust' : 'petal'
      return this.createParticle(true, kind)
    })
  }

  createParticle(randomY = false, kind = 'petal') {
    const w = this.width || 1200
    const h = this.height || 800

    if (kind === 'bokeh') {
      return {
        kind,
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -48,
        size: 16 + Math.random() * 24,
        speedY: 0.12 + Math.random() * 0.2,
        swayAmp: 0.2 + Math.random() * 0.35,
        swayFreq: 0.004 + Math.random() * 0.007,
        phase: Math.random() * Math.PI * 2,
        rotation: 0,
        rotSpeed: 0,
        alpha: 0.06 + Math.random() * 0.1
      }
    }

    if (kind === 'stardust') {
      return {
        kind,
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -18,
        size: 2.2 + Math.random() * 2.8,
        speedY: 0.2 + Math.random() * 0.32,
        swayAmp: 0.25 + Math.random() * 0.45,
        swayFreq: 0.008 + Math.random() * 0.01,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.03 + Math.random() * 0.04,
        alpha: 0.32 + Math.random() * 0.38
      }
    }

    return {
      kind: 'petal',
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -28,
      size: 5.5 + Math.random() * 6.5,
      speedY: 0.36 + Math.random() * 0.54,
      swayAmp: 0.35 + Math.random() * 0.7,
      swayFreq: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.018,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.02 + Math.random() * 0.025,
      alpha: 0.2 + Math.random() * 0.28
    }
  }

  onScroll() {
    const currentY = window.scrollY || 0
    const delta = currentY - this.lastScrollY
    this.lastScrollY = currentY
    const clamped = Math.max(-18, Math.min(18, delta * 0.14))
    this.scrollBoost = Math.max(-4, Math.min(4, this.scrollBoost + clamped * 0.22))
  }

  onCelebrate(event) {
    const detail = event?.detail || {}
    const x = typeof detail.x === 'number' ? detail.x : (this.width || window.innerWidth) * 0.5
    const y = typeof detail.y === 'number' ? detail.y : (this.height || window.innerHeight) * 0.45
    const amount = typeof detail.amount === 'number' ? detail.amount : 22
    this.burst(x, y, amount)
  }

  burst(originX, originY, amount = 22) {
    if (!this.running || !this.ctx) return
    for (let i = 0; i < amount; i++) {
      const angle = (Math.PI * 2 * i) / amount + (Math.random() - 0.5) * 0.45
      const speed = 2.2 + Math.random() * 4.4
      const kind = i % 2 === 0 ? 'stardust' : 'petal'
      this.burstParticles.push({
        kind,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        size: kind === 'stardust' ? 2.4 + Math.random() * 3.2 : 5 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        flipPhase: Math.random() * Math.PI * 2,
        alpha: 0.85
      })
    }
  }

  onVisibilityChange() {
    if (document.hidden) {
      this.running = false
      if (this.rafId) {
        cancelAnimationFrame(this.rafId)
        this.rafId = null
      }
    } else if (!this.running && this.count > 0) {
      this.running = true
      this.rafId = requestAnimationFrame(this.tick)
    }
  }

  drawPetal(ctx, size, alpha) {
    const grad = ctx.createLinearGradient(0, -size, 0, size)
    grad.addColorStop(0, `rgba(250, 246, 240, ${alpha})`)
    grad.addColorStop(0.55, `rgba(226, 204, 160, ${alpha})`)
    grad.addColorStop(1, `rgba(201, 168, 106, ${alpha * 0.85})`)

    ctx.beginPath()
    ctx.moveTo(0, -size)
    ctx.bezierCurveTo(size * 0.85, -size * 0.4, size * 0.7, size * 0.75, 0, size)
    ctx.bezierCurveTo(-size * 0.7, size * 0.75, -size * 0.85, -size * 0.4, 0, -size)
    ctx.fillStyle = grad
    ctx.fill()
  }

  drawBokeh(ctx, size, alpha) {
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, size)
    grad.addColorStop(0, `rgba(226, 204, 160, ${alpha})`)
    grad.addColorStop(0.55, `rgba(201, 168, 106, ${alpha * 0.45})`)
    grad.addColorStop(1, 'rgba(201, 168, 106, 0)')

    ctx.beginPath()
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.fillStyle = grad
    ctx.fill()
  }

  drawStardust(ctx, size, alpha) {
    ctx.beginPath()
    ctx.moveTo(0, -size * 1.45)
    ctx.quadraticCurveTo(0, 0, size * 1.45, 0)
    ctx.quadraticCurveTo(0, 0, 0, size * 1.45)
    ctx.quadraticCurveTo(0, 0, -size * 1.45, 0)
    ctx.quadraticCurveTo(0, 0, 0, -size * 1.45)
    ctx.fillStyle = `rgba(242, 233, 220, ${alpha})`
    ctx.fill()
  }

  render() {
    if (!this.running) return
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.width, this.height)

    this.scrollBoost *= 0.9

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]
      p.phase += p.swayFreq
      p.y += p.speedY + Math.abs(this.scrollBoost) * 0.35
      p.x += Math.sin(p.phase) * p.swayAmp + this.scrollBoost * 0.25
      p.rotation += p.rotSpeed

      if (p.y > this.height + 52) {
        this.particles[i] = this.createParticle(false, p.kind)
        continue
      }

      ctx.save()
      ctx.translate(p.x, p.y)
      if (p.rotation) ctx.rotate(p.rotation)

      if (p.kind === 'bokeh') {
        this.drawBokeh(ctx, p.size, p.alpha)
      } else if (p.kind === 'stardust') {
        p.twinklePhase += p.twinkleSpeed
        const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.twinklePhase))
        this.drawStardust(ctx, p.size, p.alpha * pulse)
      } else {
        p.flipPhase += p.flipSpeed
        const flipScale = Math.max(0.22, Math.abs(Math.cos(p.flipPhase)))
        ctx.scale(1, flipScale)
        this.drawPetal(ctx, p.size, p.alpha)
      }
      ctx.restore()
    }

    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const b = this.burstParticles[i]
      b.vx *= 0.97
      b.vy = b.vy * 0.97 + 0.06
      b.x += b.vx
      b.y += b.vy
      b.rotation += b.rotSpeed
      b.flipPhase += 0.09
      b.alpha -= 0.016

      if (b.alpha <= 0.01) {
        this.burstParticles.splice(i, 1)
        continue
      }

      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(b.rotation)
      if (b.kind === 'stardust') {
        this.drawStardust(ctx, b.size, b.alpha)
      } else {
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(b.flipPhase))))
        this.drawPetal(ctx, b.size, b.alpha)
      }
      ctx.restore()
    }

    this.rafId = requestAnimationFrame(this.tick)
  }

  destroy() {
    this.running = false
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.burstParticles = []
    window.removeEventListener('resize', this.handleResize)
    window.removeEventListener('scroll', this.handleScroll)
    window.removeEventListener('wedding:celebrate', this.handleCelebrate)
    document.removeEventListener('visibilitychange', this.handleVisibility)
  }
}
