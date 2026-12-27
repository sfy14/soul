'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

type CosmicCanvasProps = {
  className?: string
  /** "stars" is a deep twinkling starfield, "galaxy" adds a rotating spiral of particles. */
  variant?: 'stars' | 'galaxy'
  /** rgb triplets used for galaxy particles. */
  palette?: string[]
  /** Multiplies the galaxy's rotation and brightness (used when the heart wakes up). */
  energy?: number
  galaxyCenterX?: number
  galaxyCenterY?: number
  /** Galaxy radius as a fraction of the shorter viewport side. */
  galaxyScale?: number
  galaxyOpacity?: number
  density?: number
}

type Star = {
  x: number
  y: number
  r: number
  depth: number
  alpha: number
  speed: number
  phase: number
  rgb: string
}

type GalaxyParticle = {
  baseAngle: number
  radius: number
  speedMul: number
  size: number
  alpha: number
  rgb: string
  twinkle: number
  phase: number
  scatterX: number
  scatterY: number
}

const STAR_TINTS = ['255,245,255', '196,166,255', '244,168,207', '125,173,255', '255,213,154']
const DEFAULT_PALETTE = ['196,166,255', '244,168,207', '125,173,255', '255,245,255', '139,104,207', '255,213,154']
const TAU = Math.PI * 2

function gaussian() {
  return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 1.2
}

export default function CosmicCanvas({
  className,
  variant = 'stars',
  palette = DEFAULT_PALETTE,
  energy = 1,
  galaxyCenterX = 0.5,
  galaxyCenterY = 0.5,
  galaxyScale = 0.6,
  galaxyOpacity = 1,
  density = 1,
}: CosmicCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const energyRef = useRef(energy)
  const paletteKey = palette.join('|')

  useEffect(() => {
    energyRef.current = energy
  }, [energy])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const paletteColors = paletteKey.split('|')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let stars: Star[] = []
    let particles: GalaxyParticle[] = []
    let rotation = 0
    let elapsed = 0
    let last = performance.now()
    let raf = 0

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 }

    const build = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const area = width * height
      const starCount = Math.round(Math.min(540, Math.max(130, area / 2900)) * density)
      stars = Array.from({ length: starCount }, () => {
        const big = Math.random() > 0.92
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: big ? 1.1 + Math.random() * 0.9 : 0.3 + Math.random() * 0.65,
          depth: 0.25 + Math.random() * 0.75,
          alpha: 0.3 + Math.random() * 0.65,
          speed: 0.35 + Math.random() * 1.5,
          phase: Math.random() * TAU,
          rgb: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
        }
      })

      if (variant === 'galaxy') {
        const radius = Math.min(width, height) * galaxyScale
        const count = Math.round(Math.min(1900, Math.max(360, area / 760)) * density)
        const arms = 3
        particles = Array.from({ length: count }, (_, i) => {
          const halo = Math.random() > 0.94
          const normalized = halo ? Math.sqrt(Math.random()) : Math.pow(Math.random(), 0.62)
          const r = radius * normalized
          const arm = i % arms
          const spread = (1 - normalized) * 0.32 + 0.09
          const baseAngle = halo
            ? Math.random() * TAU
            : arm * (TAU / arms) + normalized * 6.4 + gaussian() * spread
          const colorRoll = Math.random()
          let rgb: string
          if (halo) rgb = paletteColors[Math.floor(Math.random() * paletteColors.length)]
          else if (normalized < 0.22) rgb = colorRoll > 0.45 ? '255,245,255' : '255,213,154'
          else if (normalized < 0.6) rgb = colorRoll > 0.5 ? paletteColors[0] : paletteColors[2]
          else rgb = colorRoll > 0.55 ? paletteColors[1] : paletteColors[4]

          return {
            baseAngle,
            radius: r,
            speedMul: 0.82 + Math.random() * 0.36,
            size: 0.55 + Math.pow(Math.random(), 1.9) * 1.9,
            alpha: 0.5 + Math.random() * 0.45,
            rgb,
            twinkle: 0.5 + Math.random() * 1.6,
            phase: Math.random() * TAU,
            scatterX: halo ? gaussian() * radius * 0.22 : gaussian() * radius * 0.018,
            scatterY: halo ? gaussian() * radius * 0.16 : gaussian() * radius * 0.012,
          }
        })
      } else {
        particles = []
      }

      draw()
    }

    const draw = () => {
      const px = pointer.x
      const py = pointer.y
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (const star of stars) {
        const twinkle = 0.58 + 0.42 * Math.sin(elapsed * star.speed + star.phase)
        const alpha = Math.min(1, star.alpha * twinkle)
        ctx.fillStyle = `rgba(${star.rgb},${alpha.toFixed(3)})`
        const sx = star.x + px * star.depth * 24
        const sy = star.y + py * star.depth * 16
        if (star.r < 0.85) {
          ctx.fillRect(sx - star.r, sy - star.r, star.r * 2, star.r * 2)
        } else {
          ctx.beginPath()
          ctx.arc(sx, sy, star.r, 0, TAU)
          ctx.fill()
          ctx.beginPath()
          ctx.arc(sx, sy, star.r * 2.6, 0, TAU)
          ctx.fillStyle = `rgba(${star.rgb},${(alpha * 0.12).toFixed(3)})`
          ctx.fill()
        }
      }

      if (particles.length) {
        const radius = Math.min(width, height) * galaxyScale
        const gx = width * galaxyCenterX + px * 20
        const gy = height * galaxyCenterY + py * 14
        const energyNow = energyRef.current

        ctx.save()
        ctx.globalAlpha = galaxyOpacity

        ctx.save()
        ctx.translate(gx, gy)
        ctx.scale(1.14, 0.68)
        let glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.98)
        glow.addColorStop(0, 'rgba(255,245,255,0.34)')
        glow.addColorStop(0.14, 'rgba(196,166,255,0.26)')
        glow.addColorStop(0.4, 'rgba(139,104,207,0.16)')
        glow.addColorStop(0.72, 'rgba(244,168,207,0.07)')
        glow.addColorStop(1, 'rgba(8,11,32,0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(0, 0, radius, 0, TAU)
        ctx.fill()

        glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.24)
        glow.addColorStop(0, `rgba(255,245,255,${Math.min(0.85, 0.55 * energyNow).toFixed(3)})`)
        glow.addColorStop(0.45, 'rgba(255,213,154,0.24)')
        glow.addColorStop(1, 'rgba(255,213,154,0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(0, 0, radius * 0.24, 0, TAU)
        ctx.fill()
        ctx.restore()

        for (const p of particles) {
          const angle = p.baseAngle + rotation * p.speedMul
          const twinkle = 0.72 + 0.28 * Math.sin(elapsed * p.twinkle + p.phase)
          const alpha = Math.min(1, p.alpha * twinkle * Math.min(1, galaxyOpacity + 0.1))
          const x = gx + p.scatterX + Math.cos(angle) * p.radius * 1.14
          const y = gy + p.scatterY + Math.sin(angle) * p.radius * 0.68
          ctx.fillStyle = `rgba(${p.rgb},${alpha.toFixed(3)})`
          if (p.size < 0.9) {
            ctx.fillRect(x - p.size, y - p.size, p.size * 2, p.size * 2)
          } else {
            ctx.beginPath()
            ctx.arc(x, y, p.size, 0, TAU)
            ctx.fill()
          }
        }
        ctx.restore()
      }

      ctx.globalCompositeOperation = 'source-over'
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      elapsed += dt
      rotation += dt * 0.055 * energyRef.current
      const ease = Math.min(1, dt * 4)
      pointer.x += (pointer.targetX - pointer.x) * ease
      pointer.y += (pointer.targetY - pointer.y) * ease
      draw()
      raf = requestAnimationFrame(frame)
    }

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = event.clientX / window.innerWidth - 0.5
      pointer.targetY = event.clientY / window.innerHeight - 0.5
    }
    const onPointerLeave = () => {
      pointer.targetX = 0
      pointer.targetY = 0
    }
    const onResize = () => build()

    build()
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave)
    if (!reduced) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [variant, density, galaxyScale, galaxyCenterX, galaxyCenterY, galaxyOpacity, paletteKey])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  )
}
