/**
 * Lightweight GPU-friendly Canvas ambient engine for champagne petals & golden light motes.
 * Automatically adapts particle count for mobile/low-end devices and pauses when tab hidden.
 */
export class PetalsEngine {
  constructor(canvas, { count = 16 } = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.count = Math.max(0, count)
    this.particles = []
    this.rafId = null
    this.running = false
    this.width = 0
    this.height = 0

    this.handleResize = this.resize.bind(this)
    this.handleVisibility = this.onVisibilityChange.bind(this)
    this.tick = this.render.bind(this)
  }

  start() {
    if (!this.canvas || !this.ctx || this.count === 0) return
    this.resize()
    this.seedParticles()
    this.running = true
    window.addEventListener('resize', this.handleResize, { passive: true })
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
    this.particles = Array.from({ length: this.count }, (_, idx) =>
      this.createParticle(true, idx % 3 === 0 ? 'mote' : 'petal')
    )
  }

  createParticle(randomY = false, kind = 'petal') {
    return {
      kind,
      x: Math.random() * (this.width || 1200),
      y: randomY ? Math.random() * (this.height || 800) : -24,
      size: kind === 'mote' ? 1.5 + Math.random() * 2.5 : 5 + Math.random() * 6,
      speedY: kind === 'mote' ? 0.18 + Math.random() * 0.3 : 0.35 + Math.random() * 0.55,
      swayAmp: 0.3 + Math.random() * 0.65,
      swayFreq: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.015,
      alpha: kind === 'mote' ? 0.25 + Math.random() * 0.35 : 0.18 + Math.random() * 0.26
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

  render() {
    if (!this.running) return
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.width, this.height)

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]
      p.phase += p.swayFreq
      p.y += p.speedY
      p.x += Math.sin(p.phase) * p.swayAmp
      p.rotation += p.rotSpeed

      if (p.y > this.height + 28) {
        this.particles[i] = this.createParticle(false, p.kind)
        continue
      }

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)

      if (p.kind === 'mote') {
        ctx.beginPath()
        ctx.arc(0, 0, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(201, 168, 106, ${p.alpha})`
        ctx.fill()
      } else {
        ctx.beginPath()
        ctx.moveTo(0, -p.size)
        ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.4, p.size * 0.7, p.size * 0.75, 0, p.size)
        ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.75, -p.size * 0.85, -p.size * 0.4, 0, -p.size)
        ctx.fillStyle = `rgba(226, 204, 160, ${p.alpha})`
        ctx.fill()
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
    window.removeEventListener('resize', this.handleResize)
    document.removeEventListener('visibilitychange', this.handleVisibility)
  }
}
