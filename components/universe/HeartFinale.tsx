'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { heart } from '@/lib/universe-content'
import GlowButton from './GlowButton'
import Planet from './Planet'

const LINE_DELAYS = [1500, 4000, 6400, 8900]
const BUTTON_DELAY = 11400

const CONVERGING_STARS = Array.from({ length: 24 }, (_, index) => ({
  angle: (index / 24) * Math.PI * 2 + (index % 3) * 0.4,
  distance: 250 + (index % 6) * 58,
  size: 1.5 + (index % 4) * 0.7,
  delay: 0.15 + (index % 7) * 0.32,
  color: ['#FFF5FF', '#FFD59A', '#F4A8CF', '#C4A6FF'][index % 4],
}))

export default function HeartFinale({ onFinale }: { onFinale: () => void }) {
  const reduced = useReducedMotion()
  const [revealed, setRevealed] = useState(0)
  const [showButton, setShowButton] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => {
    if (reduced) {
      setRevealed(heart.lines.length)
      setShowButton(true)
      return
    }
    const scheduled: number[] = []
    heart.lines.forEach((_, index) => {
      scheduled.push(
        window.setTimeout(() => setRevealed(index + 1), LINE_DELAYS[index] ?? 1500 + index * 2500),
      )
    })
    scheduled.push(window.setTimeout(() => setShowButton(true), BUTTON_DELAY))
    timers.current = scheduled
    return () => {
      scheduled.forEach((timer) => window.clearTimeout(timer))
      timers.current = []
    }
  }, [reduced])

  const skipAhead = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
    setRevealed(heart.lines.length)
    setShowButton(true)
  }

  return (
    <section
      aria-label="The Heart of Our Universe"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#050614]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(65% 58% at 50% 38%, #3b1a4f 0%, #1b0f36 42%, #080819 74%, #050614 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="animate-pulse-glow pointer-events-none absolute left-1/2 top-[36%] h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(244,168,207,0.55) 0%, rgba(196,166,255,0.25) 42%, transparent 70%)',
          ['--glow-duration' as string]: '6s',
        }}
      />

      {/* stars slowly gathering around the heart */}
      {!reduced && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {CONVERGING_STARS.map((star, index) => (
            <motion.span
              key={index}
              className="absolute left-1/2 top-[33%] rounded-full"
              style={{
                width: star.size,
                height: star.size,
                background: star.color,
                boxShadow: `0 0 10px 3px ${star.color}`,
              }}
              initial={{
                opacity: 0,
                x: Math.cos(star.angle) * star.distance,
                y: Math.sin(star.angle) * star.distance * 0.8,
                scale: 0.4,
              }}
              animate={{
                opacity: [0, 0.95, 0.35],
                x: Math.cos(star.angle) * 90,
                y: Math.sin(star.angle) * 70,
                scale: 1,
              }}
              transition={{
                duration: 4,
                delay: star.delay,
                repeat: Infinity,
                repeatDelay: 2.2,
                ease: 'easeOut',
              }}
            />
          ))}
        </div>
      )}

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-[#050614]"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      />

      <div className="relative z-10 flex min-h-[100svh] w-full max-w-4xl flex-col items-center justify-center px-5 py-12 text-center sm:px-8">
        <motion.div
          aria-hidden="true"
          className="w-[min(58vw,230px)] md:w-[min(30vw,330px)]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.55, filter: 'blur(12px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: reduced ? 0.6 : 2.2, delay: reduced ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <Planet
            src="/images/planet-heart.png"
            alt=""
            aura="#F4A8CF"
            accent="#FFD59A"
            orbitRing
            float
            glow={1.35}
            priority
            className="w-full"
          />
        </motion.div>

        <div className="mt-6 flex min-h-[260px] flex-col items-center justify-start sm:min-h-[250px]">
          <AnimatePresence>
            {heart.lines.map((line, index) =>
              index < revealed ? (
                <motion.p
                  key={line}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 20, filter: 'blur(10px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                  className={
                    index === 0
                      ? 'text-balance font-serif text-[clamp(1.7rem,4.2vw,2.9rem)] font-medium leading-tight text-starlight'
                      : index === 1
                        ? 'mt-5 max-w-2xl text-balance font-serif text-[clamp(1.02rem,2vw,1.35rem)] font-light leading-relaxed text-lavender/80'
                        : index === 2
                          ? 'mt-5 max-w-2xl text-balance font-serif text-[clamp(1.45rem,3.1vw,2.3rem)] font-light italic leading-snug text-blush'
                          : 'text-dawn mt-5 max-w-2xl text-balance font-serif text-[clamp(1.15rem,2.3vw,1.7rem)] font-normal italic leading-snug'
                  }
                >
                  {line}
                </motion.p>
              ) : null,
            )}
          </AnimatePresence>
        </div>

        <div className="mt-9 flex min-h-[64px] items-center justify-center">
          <AnimatePresence>
            {showButton && (
              <motion.div
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              >
                <GlowButton
                  variant="warm"
                  onClick={() => {
                    audio.celebrate()
                    onFinale()
                  }}
                  className="px-9 py-4 text-base"
                >
                  {heart.cta}
                </GlowButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {!showButton && revealed < heart.lines.length && (
        <button
          type="button"
          onClick={skipAhead}
          className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full px-4 py-2 text-[10px] font-medium uppercase tracking-[0.26em] text-lavender/45 transition-colors hover:text-starlight"
        >
          {heart.skip}
        </button>
      )}
    </section>
  )
}
