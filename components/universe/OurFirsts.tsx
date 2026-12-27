'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { ourFirsts, planets, type Milestone } from '@/lib/universe-content'
import { cn } from '@/lib/utils'
import Overlay from './Overlay'
import PlanetScene, { type SceneTheme } from './PlanetScene'

const theme: SceneTheme = {
  top: '#0f2a52',
  mid: '#0c1a3e',
  bottom: '#070a22',
  aura: '#7DADFF',
  accent: '#C4A6FF',
  planet: {
    src: '/images/planet-firsts.png',
    aura: '#7DADFF',
    className:
      'absolute left-[24%] top-[6%] w-[min(84vw,360px)] opacity-55 md:left-[6%] md:top-[10%] md:w-[min(38vw,460px)] md:opacity-75',
  },
}

type StarPoint = { x: number; y: number }

function buildStarPoints(count: number): StarPoint[] {
  const fivePoints: StarPoint[] = [
    { x: 8, y: 72 },
    { x: 28, y: 44 },
    { x: 50, y: 64 },
    { x: 71, y: 30 },
    { x: 92, y: 46 },
  ]
  const sixPoints: StarPoint[] = [
    { x: 8, y: 74 },
    { x: 25, y: 42 },
    { x: 43, y: 64 },
    { x: 60, y: 32 },
    { x: 77, y: 56 },
    { x: 92, y: 28 },
  ]
  if (count === sixPoints.length) return sixPoints
  if (count === fivePoints.length) return fivePoints
  if (count === 1) return [{ x: 50, y: 50 }]
  return Array.from({ length: count }, (_, index) => ({
    x: 8 + (84 * index) / (count - 1),
    y: 50 + Math.sin(index * 1.9 + 0.4) * 22,
  }))
}

function buildTrail(points: StarPoint[]) {
  const projected = points.map((point) => ({ x: point.x * 10, y: point.y * 5.6 }))
  return projected.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`
    const prev = projected[index - 1]
    const dx = point.x - prev.x
    return `${path} C ${prev.x + dx * 0.42} ${prev.y}, ${point.x - dx * 0.42} ${point.y}, ${point.x} ${point.y}`
  }, '')
}

export default function OurFirsts({ onBack }: { onBack: () => void }) {
  const [visitedIds, setVisitedIds] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<{ milestone: Milestone; index: number } | null>(null)
  const touchStartX = useRef<number | null>(null)
  const gradientId = useId()
  const reduced = useReducedMotion()

  const milestones = ourFirsts.milestones
  const stars = useMemo(() => buildStarPoints(milestones.length), [milestones.length])
  const trail = useMemo(() => buildTrail(stars), [stars])
  const progress = milestones.length ? visitedIds.length / milestones.length : 0

  const openMilestone = useCallback((milestone: Milestone, index: number) => {
    setActive({ milestone, index })
    setOpen(true)
    setVisitedIds((prev) => (prev.includes(milestone.id) ? prev : [...prev, milestone.id]))
    audio.chime(659.25 + index * 52)
  }, [])

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (!milestones.length) return
      const wrapped = ((nextIndex % milestones.length) + milestones.length) % milestones.length
      openMilestone(milestones[wrapped], wrapped)
    },
    [milestones, openMilestone],
  )

  useEffect(() => {
    if (!open || !active) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') goToIndex(active.index + 1)
      else if (event.key === 'ArrowLeft') goToIndex(active.index - 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, active, goToIndex])

  return (
    <PlanetScene theme={theme} mood="firsts" onBack={onBack}>
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <header className="mx-auto max-w-3xl pt-4 text-center md:pt-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-electric/85">
            Planet {planets.firsts.index} · {planets.firsts.name}
          </p>
          <h1 className="mt-4 text-balance font-serif text-[clamp(2.3rem,5.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.01em] text-starlight">
            {ourFirsts.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-lavender/80 sm:text-base">
            {ourFirsts.subtitle}
          </p>
        </header>

        <div className="relative mt-6 h-[280px] w-full sm:h-[360px] md:mt-2 md:h-[420px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 560"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7DADFF" />
                <stop offset="55%" stopColor="#C4A6FF" />
                <stop offset="100%" stopColor="#FFD59A" />
              </linearGradient>
            </defs>
            <path
              d={trail}
              fill="none"
              stroke="rgba(196,166,255,0.24)"
              strokeWidth="1"
              strokeDasharray="1 9"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={trail}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth="1.8"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - progress}
              vectorEffect="non-scaling-stroke"
              style={{
                transition: 'stroke-dashoffset 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
                filter: 'drop-shadow(0 0 6px rgba(125,173,255,0.85))',
              }}
            />
          </svg>

          {milestones.map((milestone, index) => {
            const point = stars[index]
            const visited = visitedIds.includes(milestone.id)
            return (
              <button
                key={milestone.id}
                type="button"
                onClick={() => openMilestone(milestone, index)}
                aria-label={`Open first ${index + 1}: ${milestone.title}`}
                className="group absolute z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full"
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
              >
                <span
                  aria-hidden="true"
                  className="absolute h-12 w-12 rounded-full blur-xl transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: visited
                      ? 'radial-gradient(circle, rgba(255,213,154,0.7), transparent 70%)'
                      : 'radial-gradient(circle, rgba(125,173,255,0.7), transparent 70%)',
                  }}
                />
                {visited && (
                  <span
                    aria-hidden="true"
                    className="absolute h-11 w-11 rounded-full border border-gold/40"
                  />
                )}
                <span
                  className={cn('relative', !visited && 'animate-twinkle')}
                  style={{ ['--twinkle-duration' as string]: `${3 + (index % 3) * 0.7}s` }}
                >
                  <Star
                    aria-hidden="true"
                    className={cn(
                      'h-7 w-7 transition-all duration-500 group-hover:scale-125',
                      visited
                        ? 'fill-gold text-gold drop-shadow-[0_0_16px_rgba(255,213,154,0.95)]'
                        : 'fill-electric/25 text-electric drop-shadow-[0_0_14px_rgba(125,173,255,0.9)]',
                    )}
                  />
                </span>
              </button>
            )
          })}
        </div>

        <ul className="mx-auto mt-1 flex max-w-3xl flex-wrap justify-center gap-2.5 pb-12">
          {milestones.map((milestone, index) => {
            const visited = visitedIds.includes(milestone.id)
            return (
              <li key={milestone.id}>
                <button
                  type="button"
                  onClick={() => openMilestone(milestone, index)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-full border px-4 py-2 text-left text-xs transition-all duration-300',
                    visited
                      ? 'border-gold/45 bg-gold/10 text-starlight'
                      : 'border-starlight/15 bg-midnight/40 text-lavender/85 hover:border-electric/60 hover:text-starlight',
                  )}
                >
                  <Star
                    aria-hidden="true"
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      visited ? 'fill-gold text-gold' : 'fill-electric/30 text-electric',
                    )}
                  />
                  <span className="font-medium tabular-nums text-lavender/60">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{milestone.title}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        label={active ? `First: ${active.milestone.title}` : 'Our firsts'}
        aura="#7DADFF"
        className="max-w-4xl"
      >
        {active && (
          <div
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(event) => {
              if (touchStartX.current === null) return
              const endX = event.changedTouches[0]?.clientX ?? touchStartX.current
              const delta = endX - touchStartX.current
              touchStartX.current = null
              if (Math.abs(delta) > 55) {
                goToIndex(delta < 0 ? active.index + 1 : active.index - 1)
              }
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={active.milestone.id}
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="grid items-center gap-9 md:grid-cols-[1.05fr_1fr] md:gap-12"
              >
                <motion.div
                  className="relative mx-auto w-[min(78vw,390px)] md:w-full"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-5 -z-10 rounded-[36px] bg-electric/40 blur-3xl"
                  />
                  <div className="relative overflow-hidden rounded-[1.6rem] border border-starlight/15 shadow-[0_30px_80px_-28px_rgba(0,0,0,0.95)]">
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={active.milestone.image}
                        alt={active.milestone.title}
                        fill
                        sizes="(min-width: 768px) 420px, 78vw"
                        className="object-cover object-[50%_28%]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgba(125,173,255,0.22),transparent_45%)]"
                      />
                      <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-starlight/20 bg-midnight/60 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-starlight backdrop-blur-md">
                        <Star className="h-3 w-3 fill-gold text-gold" aria-hidden="true" />
                        Chapter {String(active.index + 1).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                </motion.div>

                <div className="text-center md:text-left">
                  <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-electric/85">
                    {active.milestone.date}
                  </p>
                  <h2 className="mt-3 text-balance font-serif text-3xl font-medium leading-tight text-starlight sm:text-4xl lg:text-[2.9rem]">
                    {active.milestone.title}
                  </h2>
                  <p className="mt-5 font-serif text-lg italic leading-relaxed text-lavender/90 sm:text-xl">
                    {active.milestone.story}
                  </p>
                  <p className="mt-8 text-[10px] uppercase tracking-[0.24em] text-lavender/50">
                    Chapter {active.index + 1} of {milestones.length}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Timeline chapter navigation */}
            <div className="mt-8 flex items-center justify-center gap-4 border-t border-starlight/10 pt-5">
              <button
                type="button"
                onClick={() => goToIndex(active.index - 1)}
                aria-label="Previous chapter"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-starlight/18 bg-midnight/60 text-starlight transition-all hover:border-electric/60 hover:text-white hover:shadow-[0_0_20px_-6px_rgba(125,173,255,0.85)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2.5" role="tablist" aria-label="Choose a chapter">
                {milestones.map((milestone, idx) => {
                  const isCurrent = idx === active.index
                  return (
                    <button
                      key={milestone.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`View chapter ${idx + 1}: ${milestone.title}`}
                      onClick={() => goToIndex(idx)}
                      className={cn(
                        'h-2 rounded-full transition-all duration-300',
                        isCurrent
                          ? 'w-7 bg-electric shadow-[0_0_12px_rgba(125,173,255,0.9)]'
                          : 'w-2 bg-starlight/25 hover:bg-starlight/55',
                      )}
                    />
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => goToIndex(active.index + 1)}
                aria-label="Next chapter"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-starlight/18 bg-midnight/60 text-starlight transition-all hover:border-electric/60 hover:text-white hover:shadow-[0_0_20px_-6px_rgba(125,173,255,0.85)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Overlay>
    </PlanetScene>
  )
}
