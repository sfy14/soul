'use client'

import { useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

const STAR_COLORS = ['#fff5ff', '#ffd59a', '#f4a8cf', '#c4a6ff']

function makeRng(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

const STARFIELD = Array.from({ length: 96 }, (_, index) => {
  const random = makeRng(index * 7919 + 17)
  return {
    left: random() * 100,
    top: random() * 100,
    size: 1 + random() * 1.6,
    color: STAR_COLORS[Math.floor(random() * STAR_COLORS.length)],
    duration: 2.6 + random() * 4.2,
    delay: -random() * 7,
    opacity: 0.28 + random() * 0.5,
    glow: random() > 0.7,
  }
})

const PARTICLES = Array.from({ length: 18 }, (_, index) => {
  const random = makeRng(index * 6151 + 41)
  return {
    left: 4 + random() * 92,
    top: 38 + random() * 66,
    size: 2 + random() * 4,
    color: STAR_COLORS[Math.floor(random() * STAR_COLORS.length)],
    duration: 15 + random() * 18,
    delay: -random() * 32,
    drift: (random() * 2 - 1) * 70,
  }
})

type ConstellationBackdropProps = {
  /** Brightens the starfield for a moment when the heart is completed. */
  energized?: boolean
}

export default function ConstellationBackdrop({ energized = false }: ConstellationBackdropProps) {
  const reduced = useReducedMotion()

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(125% 95% at 50% 12%, #1b1847 0%, #12153a 32%, #0b0f29 58%, #060819 100%)',
        }}
      />

      <div
        className="animate-drift absolute -left-[18%] top-[-14%] h-[78vh] w-[78vh] rounded-full opacity-60 mix-blend-screen blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139,104,207,0.72) 0%, rgba(51,36,93,0.3) 48%, transparent 72%)',
          ['--drift-duration' as string]: '34s',
        }}
      />
      <div
        className="animate-drift absolute -right-[15%] bottom-[-20%] h-[70vh] w-[70vh] rounded-full opacity-55 mix-blend-screen blur-[115px]"
        style={{
          background:
            'radial-gradient(circle, rgba(244,168,207,0.5) 0%, rgba(125,173,255,0.22) 50%, transparent 72%)',
          ['--drift-duration' as string]: '38s',
          ['--drift-delay' as string]: '-9s',
        }}
      />
      <div
        className="animate-drift absolute left-[34%] top-[32%] h-[52vh] w-[52vh] rounded-full opacity-35 mix-blend-screen blur-[105px]"
        style={{
          background:
            'radial-gradient(circle, rgba(125,173,255,0.6) 0%, rgba(139,104,207,0.2) 48%, transparent 70%)',
          ['--drift-duration' as string]: '27s',
          ['--drift-delay' as string]: '-6s',
        }}
      />

      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-[1800ms] ease-out',
          energized ? 'opacity-100' : 'opacity-[0.62]',
        )}
      >
        {STARFIELD.map((star, index) => (
          <span
            key={index}
            className="animate-twinkle absolute rounded-full"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              backgroundColor: star.color,
              opacity: star.opacity,
              boxShadow: star.glow ? `0 0 ${star.size * 4}px ${star.size}px ${star.color}66` : undefined,
              ['--twinkle-duration' as string]: `${star.duration}s`,
              ['--twinkle-delay' as string]: `${star.delay}s`,
            }}
          />
        ))}

        {PARTICLES.map((particle, index) => (
          <span
            key={`particle-${index}`}
            className={cn('absolute rounded-full', !reduced && 'animate-particle-rise')}
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              width: particle.size,
              height: particle.size,
              background: `radial-gradient(circle, ${particle.color} 0%, transparent 72%)`,
              boxShadow: `0 0 ${particle.size * 3}px ${particle.size}px ${particle.color}40`,
              opacity: reduced ? 0.35 : undefined,
              ['--particle-duration' as string]: `${particle.duration}s`,
              ['--particle-delay' as string]: `${particle.delay}s`,
              ['--particle-drift' as string]: `${particle.drift}px`,
            }}
          />
        ))}
      </div>

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(75% 65% at 50% 48%, transparent 35%, rgba(4,6,20,0.52) 100%)',
        }}
      />
    </div>
  )
}
