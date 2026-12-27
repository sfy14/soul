'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

type Flight = {
  id: number
  startX: number
  startY: number
  dx: number
  dy: number
  angle: number
  duration: number
}

type ShootingStarProps = {
  /** When true the star can be caught (and triggers the wish surprise). */
  interactive?: boolean
  onCatch?: () => void
  className?: string
}

/** A comet that occasionally crosses the sky. Decorative in the intro, catchable in the galaxy. */
export default function ShootingStar({ interactive = false, onCatch, className }: ShootingStarProps) {
  const reduced = useReducedMotion()
  const [flight, setFlight] = useState<Flight | null>(null)

  useEffect(() => {
    if (reduced) return
    let cancelled = false
    const timers: number[] = []

    const launch = () => {
      if (cancelled) return
      const startX = (0.52 + Math.random() * 0.4) * window.innerWidth
      const startY = (0.05 + Math.random() * 0.3) * window.innerHeight
      const dx = -(0.24 + Math.random() * 0.22) * window.innerWidth
      const dy = (0.1 + Math.random() * 0.14) * window.innerHeight
      const id = Date.now() + Math.random()
      setFlight({
        id,
        startX,
        startY,
        dx,
        dy,
        angle: (Math.atan2(dy, dx) * 180) / Math.PI,
        duration: 2.8 + Math.random() * 1.1,
      })
      timers.push(window.setTimeout(() => setFlight((current) => (current?.id === id ? null : current)), 4600))
    }

    const loop = (delay: number) => {
      timers.push(
        window.setTimeout(() => {
          launch()
          loop(interactive ? 6500 + Math.random() * 6500 : 5200 + Math.random() * 5200)
        }, delay),
      )
    }

    loop(interactive ? 4200 : 1800)

    return () => {
      cancelled = true
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [reduced, interactive])

  if (!flight) return null

  return (
    <div aria-hidden={!interactive} className={cn('pointer-events-none fixed inset-0 z-30', className)}>
      <motion.button
        key={flight.id}
        type="button"
        disabled={!interactive}
        aria-label={interactive ? 'Catch the shooting star' : undefined}
        tabIndex={interactive ? 0 : -1}
        onClick={() => {
          if (!interactive) return
          setFlight(null)
          onCatch?.()
        }}
        className={cn(
          'absolute flex h-16 w-64 origin-right items-center justify-end p-2',
          interactive ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none',
        )}
        style={{ left: flight.startX, top: flight.startY, rotate: `${flight.angle}deg` }}
        initial={{ opacity: 0, x: 0, y: 0 }}
        animate={{ opacity: [0, 1, 1, 0], x: flight.dx, y: flight.dy }}
        transition={{ duration: flight.duration, times: [0, 0.14, 0.78, 1], ease: 'easeOut' }}
      >
        <span
          aria-hidden="true"
          className="h-[2px] w-full rounded-full transition-[height] group-hover:h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,245,255,0) 0%, rgba(196,166,255,0.55) 58%, rgba(255,245,255,0.98) 100%)',
            boxShadow: '0 0 16px 3px rgba(196,166,255,0.45)',
          }}
        />
        <span
          aria-hidden="true"
          className="absolute right-0 h-2.5 w-2.5 rounded-full bg-starlight"
          style={{
            boxShadow:
              '0 0 14px 5px rgba(255,213,154,0.95), 0 0 34px 12px rgba(244,168,207,0.6)',
          }}
        />
      </motion.button>
    </div>
  )
}
