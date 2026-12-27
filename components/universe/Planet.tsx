'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'
import { withAlpha } from '@/lib/colors'

type PlanetProps = {
  src: string
  alt: string
  /** Primary glow colour (hex). */
  aura: string
  accent?: string
  /** Sizes the planet; the component keeps a square aspect ratio. */
  className?: string
  glow?: number
  dimmed?: boolean
  interactive?: boolean
  float?: boolean
  orbitRing?: boolean
  moons?: boolean
  priority?: boolean
  hovered?: boolean
  imageClassName?: string
}

/** Hand-painted planet artwork layered with living glow, orbits, moons and hover sparkles. */
export default function Planet({
  src,
  alt,
  aura,
  accent = '#FFF5FF',
  className,
  glow = 1,
  dimmed = false,
  interactive = false,
  float = true,
  orbitRing = false,
  moons = false,
  priority = false,
  hovered = false,
  imageClassName,
}: PlanetProps) {
  const glowOpacity = dimmed ? 0.22 : glow

  return (
    <div className={cn('group relative aspect-square select-none', className)}>
      {/* soft outer aura */}
      <div
        aria-hidden="true"
        className="animate-pulse-glow pointer-events-none absolute -inset-[30%] rounded-full blur-2xl transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle, ${withAlpha(aura, 0.55)} 0%, ${withAlpha(aura, 0.2)} 40%, transparent 70%)`,
          opacity: glowOpacity,
          ['--glow-duration' as string]: '5.5s',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[8%] rounded-full blur-xl transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle at 38% 32%, ${withAlpha(accent, 0.32)} 0%, transparent 62%)`,
          opacity: dimmed ? 0.15 : 0.7 * glowOpacity,
        }}
      />

      {/* orbital path + drifting moons */}
      {orbitRing && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[22%] opacity-40 transition-opacity duration-700 group-hover:opacity-90"
            style={{ transform: 'rotate(-16deg) scaleY(0.55)' }}
          >
            <div
              className="animate-orbit h-full w-full rounded-full border border-dashed"
              style={{
                borderColor: withAlpha(aura, hovered ? 0.55 : 0.32),
                ['--orbit-duration' as string]: '38s',
              }}
            >
              <span
                className="absolute left-1/2 top-0 h-[3.5%] w-[3.5%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background: accent,
                  boxShadow: `0 0 12px 3px ${withAlpha(accent, 0.8)}`,
                }}
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[32%] opacity-25 transition-opacity duration-700 group-hover:opacity-60"
            style={{ transform: 'rotate(-16deg) scaleY(0.5)' }}
          >
            <div
              className="animate-orbit-reverse h-full w-full rounded-full border"
              style={{
                borderColor: withAlpha(aura, 0.22),
                ['--orbit-duration' as string]: '52s',
              }}
            >
              <span
                className="absolute bottom-0 left-1/2 h-[2%] w-[2%] -translate-x-1/2 translate-y-1/2 rounded-full"
                style={{
                  background: withAlpha(aura, 0.9),
                  boxShadow: `0 0 10px 2px ${withAlpha(aura, 0.7)}`,
                }}
              />
            </div>
          </div>
        </>
      )}

      {moons && !orbitRing && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[20%]"
            style={{ transform: 'rotate(-12deg) scaleY(0.6)' }}
          >
            <div className="animate-orbit h-full w-full rounded-full" style={{ ['--orbit-duration' as string]: '26s' }}>
              <span
                className="absolute left-1/2 top-0 h-[4.5%] w-[4.5%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ background: withAlpha(accent, 0.95), boxShadow: `0 0 10px 2px ${withAlpha(aura, 0.75)}` }}
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[28%]"
            style={{ transform: 'rotate(-12deg) scaleY(0.55)' }}
          >
            <div
              className="animate-orbit-reverse h-full w-full rounded-full"
              style={{ ['--orbit-duration' as string]: '40s' }}
            >
              <span
                className="absolute bottom-0 left-1/2 h-[2.6%] w-[2.6%] -translate-x-1/2 translate-y-1/2 rounded-full"
                style={{ background: withAlpha(aura, 0.85), boxShadow: `0 0 8px 2px ${withAlpha(aura, 0.6)}` }}
              />
            </div>
          </div>
        </>
      )}

      {/* hover sparkles */}
      {interactive && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          {[
            { top: '8%', left: '16%', s: 3, delay: '0s' },
            { top: '22%', right: '6%', s: 2.4, delay: '0.6s' },
            { bottom: '16%', left: '10%', s: 2.2, delay: '1.1s' },
            { bottom: '8%', right: '22%', s: 3.2, delay: '0.3s' },
            { top: '46%', right: '-2%', s: 2, delay: '1.5s' },
          ].map((spark, index) => (
            <span
              key={index}
              className="animate-twinkle absolute rounded-full"
              style={{
                top: spark.top,
                left: spark.left,
                right: spark.right,
                bottom: spark.bottom,
                width: spark.s,
                height: spark.s,
                background: accent,
                boxShadow: `0 0 8px 2px ${withAlpha(aura, 0.9)}`,
                ['--twinkle-duration' as string]: '2.8s',
                ['--twinkle-delay' as string]: spark.delay,
              }}
            />
          ))}
        </div>
      )}

      <div className={cn('absolute inset-0', float && 'animate-float')}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(min-width: 768px) 420px, 240px"
          className={cn(
            'object-contain transition-all duration-700 ease-out',
            interactive && 'group-hover:scale-[1.06]',
            hovered && 'scale-[1.04]',
            dimmed && 'opacity-65 saturate-[0.62] brightness-90',
            imageClassName,
          )}
        />
      </div>
    </div>
  )
}
