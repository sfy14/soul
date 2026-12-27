'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'
import {
  CONSTELLATION_HEART_POINTS,
  CONSTELLATION_SEQUENCE,
  CONSTELLATION_STARS,
  getConstellationStar,
} from '@/lib/constellation-puzzle'
import { cn } from '@/lib/utils'

type PuzzleBoardProps = {
  connected: string[]
  wrongId: string | null
  hintId: string | null
  solved: boolean
  burst: boolean
  onStar: (id: string) => void
  className?: string
}

const HEART_PATH = `M ${CONSTELLATION_HEART_POINTS.map((star) => `${star.x} ${star.y}`).join(' L ')} Z`
const HEART_CENTER = { x: 50, y: 51 }

const GUIDE_TICKS = Array.from({ length: 24 }, (_, index) => {
  const angle = (index / 24) * Math.PI * 2
  const strong = index % 6 === 0
  const inner = strong ? 42 : 44.2
  const outer = 46.4
  return {
    x1: 50 + Math.cos(angle) * inner,
    y1: 50 + Math.sin(angle) * inner,
    x2: 50 + Math.cos(angle) * outer,
    y2: 50 + Math.sin(angle) * outer,
    strong,
  }
})

const BURST_COLORS = ['#fff5ff', '#ffd59a', '#f4a8cf', '#c4a6ff']
const BURST_PARTICLES = Array.from({ length: 44 }, (_, index) => {
  const angle = index * 2.399963 + 0.35
  const distance = 22 + (((index * 37) % 100) / 100) * 25
  return {
    cx: Math.min(98, Math.max(2, HEART_CENTER.x + Math.cos(angle) * distance)),
    cy: Math.min(98, Math.max(2, HEART_CENTER.y + Math.sin(angle) * distance * 0.92)),
    r: 0.45 + ((index * 17) % 10) / 16,
    color: BURST_COLORS[index % BURST_COLORS.length],
    delay: (index % 10) * 0.025,
    duration: 1.5 + ((index * 13) % 10) * 0.08,
  }
})

function buildLines(connected: string[], solved: boolean): [string, string][] {
  const pairs: [string, string][] = []
  for (let i = 0; i < connected.length - 1; i++) pairs.push([connected[i], connected[i + 1]])
  if (solved && connected.length === CONSTELLATION_SEQUENCE.length) {
    pairs.push([connected[connected.length - 1], connected[0]])
  }
  return pairs
}

export default function PuzzleBoard({
  connected,
  wrongId,
  hintId,
  solved,
  burst,
  onStar,
  className,
}: PuzzleBoardProps) {
  const reduced = useReducedMotion()
  const uid = useId().replace(/:/g, '')
  const lineGradientId = `constellation-line-${uid}`
  const haloGradientId = `constellation-halo-${uid}`
  const pairs = buildLines(connected, solved)
  const showBurst = solved && burst && !reduced

  return (
    <div
      role="group"
      aria-label="Constellation puzzle: connect the seven hidden lights in order."
      className={cn('relative aspect-square touch-manipulation select-none', className)}
    >
      {solved && (
        <motion.div
          aria-hidden="true"
          className="animate-pulse-glow pointer-events-none absolute left-1/2 top-1/2 h-[76%] w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(244,168,207,0.52) 0%, rgba(196,166,255,0.28) 48%, transparent 72%)',
            ['--glow-duration' as string]: '3.8s',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1 }}
        />
      )}

      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={lineGradientId} x1="12%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#FFD59A" />
            <stop offset="48%" stopColor="#F4A8CF" />
            <stop offset="100%" stopColor="#C4A6FF" />
          </linearGradient>
          <radialGradient id={haloGradientId} cx="50%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#F4A8CF" stopOpacity="0.6" />
            <stop offset="52%" stopColor="#C4A6FF" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#C4A6FF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Quiet star-chart markings: rings and ticks only, never the heart. */}
        <g fill="none" stroke="rgba(196,166,255,0.32)" strokeWidth="0.22">
          <circle cx="50" cy="50" r="46" strokeDasharray="0.45 2.8" opacity="0.75" />
          <circle cx="50" cy="50" r="35.5" strokeDasharray="0.3 3.5" opacity="0.5" />
          {GUIDE_TICKS.map((tick, index) => (
            <line
              key={index}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              opacity={tick.strong ? 0.8 : 0.38}
            />
          ))}
        </g>

        {solved && (
          <>
            <motion.circle
              cx={HEART_CENTER.x}
              cy={HEART_CENTER.y}
              fill={`url(#${haloGradientId})`}
              initial={{ opacity: 0, r: 22 }}
              animate={{ opacity: 1, r: 43 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.path
              d={HEART_PATH}
              fill={`url(#${haloGradientId})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.58 }}
              transition={{ duration: 1.1 }}
            />
            <motion.path
              d={HEART_PATH}
              fill="none"
              stroke={`url(#${lineGradientId})`}
              strokeWidth="2.8"
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ opacity: 0 }}
              animate={{ opacity: burst ? 0.65 : 0.38 }}
              transition={{ duration: 1.1 }}
              style={{ filter: 'blur(2.4px)' }}
            />
            <motion.path
              d={HEART_PATH}
              fill="none"
              stroke={`url(#${lineGradientId})`}
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ duration: 1 }}
              style={{ filter: 'blur(0.8px)' }}
            />
          </>
        )}

        {pairs.map(([fromId, toId], index) => {
          const from = getConstellationStar(fromId)
          const to = getConstellationStar(toId)
          if (!from || !to) return null
          return (
            <motion.path
              key={`${fromId}-${toId}`}
              d={`M ${from.x} ${from.y} L ${to.x} ${to.y}`}
              fill="none"
              stroke={`url(#${lineGradientId})`}
              strokeLinecap="round"
              strokeWidth={solved ? 0.95 : 0.58}
              initial={reduced ? { opacity: 1 } : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: solved ? 1 : 0.84 }}
              transition={{
                pathLength: {
                  duration: solved ? 0.95 : 0.55,
                  ease: [0.16, 1, 0.3, 1],
                  delay: solved ? index * 0.03 : 0,
                },
                opacity: { duration: 0.35 },
              }}
              style={{
                filter: solved
                  ? 'drop-shadow(0 0 1.6px rgba(244,168,207,0.95)) drop-shadow(0 0 3px rgba(196,166,255,0.6))'
                  : 'drop-shadow(0 0 1px rgba(244,168,207,0.82))',
              }}
            />
          )
        })}

        {showBurst && (
          <motion.circle
            cx={HEART_CENTER.x}
            cy={HEART_CENTER.y}
            fill="none"
            stroke="#F4A8CF"
            strokeWidth="0.45"
            initial={{ r: 8, opacity: 0.75 }}
            animate={{ r: 49, opacity: 0 }}
            transition={{ duration: 1.3, ease: 'easeOut' }}
          />
        )}

        {showBurst &&
          BURST_PARTICLES.map((particle, index) => (
            <motion.circle
              key={`burst-${index}`}
              fill={particle.color}
              style={{ filter: 'drop-shadow(0 0 1.2px rgba(255,213,154,0.9))' }}
              initial={{ cx: HEART_CENTER.x, cy: HEART_CENTER.y, r: 0, opacity: 0 }}
              animate={{
                cx: particle.cx,
                cy: particle.cy,
                r: [0, particle.r, particle.r * 0.3, 0],
                opacity: [0, 1, 0.85, 0],
              }}
              transition={{ duration: particle.duration, delay: particle.delay, ease: 'easeOut' }}
            />
          ))}
      </svg>

      {CONSTELLATION_STARS.map((star, index) => {
        const isConnected = connected.includes(star.id)
        const isHinted = hintId === star.id && !isConnected
        const isWrong = wrongId === star.id
        return (
          <button
            key={star.id}
            type="button"
            disabled={isConnected || solved}
            aria-pressed={isConnected}
            aria-label={
              isConnected
                ? `Star ${index + 1} of ${CONSTELLATION_STARS.length}, connected`
                : `Star ${index + 1} of ${CONSTELLATION_STARS.length}`
            }
            onClick={() => onStar(star.id)}
            className={cn(
              'group absolute z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full transition-transform duration-200 disabled:cursor-default',
              !solved && !isConnected && 'cursor-pointer hover:scale-110 active:scale-95',
              isWrong && 'animate-shake',
            )}
            style={{ left: `${star.x}%`, top: `${star.y}%` }}
          >
            {isHinted && (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-0 rounded-full border border-gold/80',
                    reduced ? 'opacity-80' : 'animate-ping',
                  )}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full border border-lavender/80 shadow-[0_0_18px_2px_rgba(196,166,255,0.65)]"
                />
              </>
            )}

            {isWrong && (
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full border border-destructive/70 bg-destructive/10"
              />
            )}

            <span
              aria-hidden="true"
              className={cn(
                'absolute rounded-full transition-all duration-500',
                isConnected
                  ? 'animate-pulse-glow h-9 w-9 opacity-100'
                  : 'h-6 w-6 opacity-70 group-hover:scale-125 group-hover:opacity-100',
                isHinted && 'scale-125 opacity-100',
              )}
              style={{
                background: isConnected
                  ? 'radial-gradient(circle, rgba(255,213,154,0.78) 0%, rgba(244,168,207,0.36) 46%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(255,213,154,0.52) 0%, rgba(196,166,255,0.24) 50%, transparent 74%)',
                ['--glow-duration' as string]: `${3.2 + (index % 3) * 0.5}s`,
              }}
            />

            <span
              aria-hidden="true"
              className={cn(
                'relative rounded-full bg-starlight transition-all duration-500',
                isConnected ? 'h-2.5 w-2.5' : 'h-2 w-2 group-hover:h-2.5 group-hover:w-2.5',
              )}
              style={{
                boxShadow: isConnected
                  ? '0 0 10px 4px rgba(255,213,154,0.95), 0 0 22px 8px rgba(244,168,207,0.55)'
                  : '0 0 8px 2px rgba(255,213,154,0.8), 0 0 18px 6px rgba(196,166,255,0.42)',
              }}
            />
          </button>
        )
      })}
    </div>
  )
}
