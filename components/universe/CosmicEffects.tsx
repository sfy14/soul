'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Heart, Sparkles } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { personal, type PlanetId } from '@/lib/universe-content'

const PARTICLE_COLORS: Record<PlanetId, string[]> = {
  memory: ['#F4A8CF', '#FFD59A', '#FFF5FF'],
  little: ['#C4A6FF', '#F4A8CF', '#E7D8FF'],
  firsts: ['#7DADFF', '#FFF5FF', '#C4A6FF'],
  tomorrow: ['#FFD59A', '#FFC27D', '#F4A8CF'],
}

/** Subtle film-grain & vignette texture that gives gradients a velvety cinema finish. */
export function FilmAtmosphere() {
  return (
    <>
      <div aria-hidden="true" className="cosmic-vignette pointer-events-none fixed inset-0 z-[2]" />
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-[3]" />
    </>
  )
}

/** Lightweight themed micro-particles unique to each planet world. */
export function WorldParticles({ mood }: { mood: PlanetId }) {
  const reduced = useReducedMotion()
  const colors = PARTICLE_COLORS[mood]

  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const seed = (i + 1) * 37.71
        const left = ((seed * 13.3) % 96) + 2
        const top = mood === 'memory' ? ((seed * 7.9) % 85) + 5 : ((seed * 11.1) % 60) + 38
        const size = mood === 'memory' ? 3 + (i % 4) * 1.4 : 2 + (i % 3) * 1.2
        const duration = 12 + (i % 6) * 2.8
        const delay = -((i * 2.1) % duration)
        const drift = ((i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 9))
        return {
          left: `${left.toFixed(1)}%`,
          top: `${top.toFixed(1)}%`,
          size,
          duration: `${duration.toFixed(1)}s`,
          delay: `${delay.toFixed(1)}s`,
          drift: `${drift}px`,
          color: colors[i % colors.length],
        }
      }),
    [mood, colors],
  )

  if (reduced) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p, index) => (
        <span
          key={index}
          className={
            mood === 'firsts'
              ? 'animate-twinkle absolute rounded-full'
              : 'animate-particle-rise absolute rounded-full'
          }
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: mood === 'memory' ? p.size * 1.35 : p.size,
            borderRadius: mood === 'memory' ? '60% 40% 60% 40%' : '9999px',
            background: p.color,
            boxShadow: `0 0 ${mood === 'tomorrow' ? 14 : 10}px 2px ${p.color}`,
            opacity: mood === 'memory' ? 0.5 : 0.7,
            ['--particle-duration' as string]: p.duration,
            ['--particle-delay' as string]: p.delay,
            ['--particle-drift' as string]: p.drift,
            ['--twinkle-duration' as string]: p.duration,
            ['--twinkle-delay' as string]: p.delay,
          }}
        />
      ))}
    </div>
  )
}

/** Secret #SOUL easter egg shower triggered by typing the secret word or triple-tapping #SOUL. */
export function HeartShower({ activeKey, onDone }: { activeKey: number; onDone: () => void }) {
  const reduced = useReducedMotion()

  const drops = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        left: 4 + ((i * 19.7) % 92),
        size: 14 + (i % 4) * 5,
        delay: (i % 8) * 0.14,
        duration: 2.8 + (i % 5) * 0.45,
        isHeart: i % 3 !== 0,
        drift: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 14),
        color: ['#F4A8CF', '#FFD59A', '#C4A6FF', '#FFF5FF'][i % 4],
      })),
    [],
  )

  useEffect(() => {
    if (!activeKey) return
    const timer = window.setTimeout(onDone, 4800)
    return () => window.clearTimeout(timer)
  }, [activeKey, onDone])

  return (
    <AnimatePresence>
      {activeKey > 0 && (
        <motion.div
          key={activeKey}
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
        >
          {!reduced &&
            drops.map((d, i) => (
              <motion.span
                key={i}
                className="absolute -top-8"
                style={{ left: `${d.left}%`, color: d.color }}
                initial={{ y: 0, x: 0, opacity: 0, scale: 0.6, rotate: -12 }}
                animate={{
                  y: '112vh',
                  x: d.drift,
                  opacity: [0, 0.95, 0.9, 0],
                  scale: [0.6, 1.05, 0.95, 0.8],
                  rotate: d.drift > 0 ? 22 : -22,
                }}
                transition={{ duration: d.duration, delay: d.delay, ease: 'easeInOut' }}
              >
                {d.isHeart ? (
                  <Heart
                    style={{ width: d.size, height: d.size }}
                    className="fill-current drop-shadow-[0_0_12px_rgba(244,168,207,0.85)]"
                  />
                ) : (
                  <Sparkles
                    style={{ width: d.size, height: d.size }}
                    className="drop-shadow-[0_0_12px_rgba(255,213,154,0.85)]"
                  />
                )}
              </motion.span>
            ))}

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-24 w-[min(90vw,360px)] -translate-x-1/2 rounded-3xl border border-blush/40 bg-midnight/85 px-6 py-4 text-center shadow-[0_0_50px_-10px_rgba(244,168,207,0.9)] backdrop-blur-xl"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-gold/90">
              {personal.secretEasterEggTitle}
            </p>
            <p className="mt-1.5 font-hand text-2xl leading-snug text-starlight">
              {personal.secretEasterEggMessage}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
