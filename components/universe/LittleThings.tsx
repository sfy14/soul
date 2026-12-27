'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useCallback, useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { littleThings, planets } from '@/lib/universe-content'
import { cn } from '@/lib/utils'
import GlowButton from './GlowButton'
import PlanetScene, { type SceneTheme } from './PlanetScene'

const theme: SceneTheme = {
  top: '#32236d',
  mid: '#1d1649',
  bottom: '#0a0a26',
  aura: '#C4A6FF',
  accent: '#F4A8CF',
  planet: {
    src: '/images/planet-little.png',
    aura: '#C4A6FF',
    className:
      'absolute left-[-28%] top-[5%] w-[min(86vw,360px)] opacity-45 md:left-[-5%] md:top-[7%] md:w-[min(38vw,470px)] md:opacity-70',
  },
}

const TAU = Math.PI * 2
const messages = littleThings.messages

export default function LittleThings({ onBack }: { onBack: () => void }) {
  const [revealed, setRevealed] = useState<number | null>(null)
  const [seen, setSeen] = useState<number[]>([])
  const reduced = useReducedMotion()

  const reveal = useCallback((index: number) => {
    setRevealed(index)
    setSeen((prev) => (prev.includes(index) ? prev : [...prev, index]))
    audio.chime(587.33 + index * 44)
  }, [])

  const giveRandomReason = () => {
    const all = messages.map((_, index) => index)
    const fresh = all.filter((index) => !seen.includes(index) && index !== revealed)
    const pool = fresh.length ? fresh : all.filter((index) => index !== revealed)
    const pick = pool[Math.floor(Math.random() * pool.length)]
    if (pick !== undefined) {
      audio.sparkle()
      reveal(pick)
    }
  }

  return (
    <PlanetScene theme={theme} mood="little" onBack={onBack}>
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <header className="mx-auto max-w-3xl pt-4 text-center md:pt-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-lavender/80">
            Planet {planets.little.index} · {planets.little.name}
          </p>
          <h1 className="mt-4 text-balance font-serif text-[clamp(2.3rem,5.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.01em] text-starlight">
            {littleThings.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-lavender/80 sm:text-base">
            {littleThings.subtitle}
          </p>
        </header>

        <div className="relative mx-auto mt-6 h-[600px] w-full max-w-3xl md:h-[540px]">
          <div
            aria-hidden="true"
            className="animate-pulse-glow pointer-events-none absolute left-1/2 top-1/2 h-[58%] w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(196,166,255,0.42) 0%, rgba(244,168,207,0.16) 48%, transparent 72%)',
              ['--glow-duration' as string]: '7s',
            }}
          />

          {/* centre stage where each reason unfolds */}
          <div
            aria-live="polite"
            className="absolute left-1/2 top-1/2 z-10 w-[68%] max-w-[460px] -translate-x-1/2 -translate-y-1/2 px-2 text-center"
          >
            <AnimatePresence mode="wait">
              {revealed !== null ? (
                <motion.div
                  key={revealed}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 16, scale: 0.94, filter: 'blur(10px)' }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: -12, scale: 0.97, filter: 'blur(8px)' }
                  }
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-4 flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-gold/10"
                  >
                    <Sparkles className="h-4 w-4 text-gold" />
                  </div>
                  <p className="text-balance font-serif text-[clamp(1.12rem,2.4vw,1.65rem)] font-light italic leading-[1.45] text-starlight">
                    {messages[revealed]}
                  </p>
                  <p className="mt-5 text-[10px] uppercase tracking-[0.24em] text-lavender/55">
                    Reason {revealed + 1} of {messages.length}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <p className="text-balance font-serif text-xl font-light italic text-lavender/75 sm:text-2xl">
                    A whole sky of little reasons...
                  </p>
                  <p className="mt-3 text-[10px] uppercase tracking-[0.24em] text-lavender/45">
                    Tap a glowing light
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* orbiting capsules of little reasons */}
          {messages.map((_, index) => {
            const angle = (index / messages.length) * TAU - Math.PI / 2
            const left = 50 + Math.cos(angle) * 42.5
            const top = 50 + Math.sin(angle) * 40.5
            const visited = seen.includes(index)
            const current = revealed === index
            return (
              <div
                key={index}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${left}%`, top: `${top}%` }}
              >
                <button
                  type="button"
                  onClick={() => reveal(index)}
                  aria-label={`Open little reason ${index + 1}`}
                  aria-pressed={current}
                  className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full"
                  style={{
                    ['--float-duration' as string]: `${6 + (index % 4)}s`,
                    ['--float-delay' as string]: `${-index * 0.8}s`,
                  }}
                >
                  <span className="animate-float relative flex h-14 w-14 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-0 rounded-full blur-lg transition-opacity duration-500 group-hover:opacity-100',
                        visited ? 'opacity-40' : 'opacity-70',
                      )}
                      style={{
                        background:
                          'radial-gradient(circle, rgba(244,168,207,0.95) 0%, rgba(196,166,255,0.35) 55%, transparent 75%)',
                      }}
                    />
                    <span
                      className={cn(
                        'relative flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-[2px] transition-all duration-500 group-hover:scale-110',
                        visited
                          ? 'border-gold/60 bg-gold/15 shadow-[0_0_22px_-4px_rgba(255,213,154,0.85)]'
                          : 'border-starlight/50 bg-midnight/35 shadow-[0_0_24px_-4px_rgba(244,168,207,0.95)]',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'rounded-full transition-all duration-500',
                          visited
                            ? 'h-2 w-2 bg-gold shadow-[0_0_8px_2px_rgba(255,213,154,0.85)]'
                            : 'animate-twinkle h-2.5 w-2.5 bg-starlight shadow-[0_0_10px_3px_rgba(196,166,255,0.95)]',
                        )}
                        style={{ ['--twinkle-duration' as string]: `${2.8 + (index % 3) * 0.6}s` }}
                      />
                    </span>
                  </span>
                </button>
              </div>
            )
          })}
        </div>

        <div className="flex justify-center pb-12 pt-2">
          <GlowButton variant="solid" size="md" onClick={giveRandomReason}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {littleThings.randomLabel}
          </GlowButton>
        </div>
      </div>
    </PlanetScene>
  )
}
