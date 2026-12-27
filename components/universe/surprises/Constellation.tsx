'use client'

import { useId } from 'react'
import {
  CONSTELLATION_CLUSTER_POINTS,
  CONSTELLATION_HEART_POINTS,
} from '@/lib/constellation-puzzle'
import { cn } from '@/lib/utils'

const CLUSTER_LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [3, 4],
  [5, 6],
]

const HEART_POLYGON = CONSTELLATION_HEART_POINTS.map((star) => `${star.x},${star.y}`).join(' ')

type ConstellationProps = {
  solved: boolean
  onOpen: () => void
  className?: string
}

/**
 * The quiet star cluster hidden in the galaxy. Unsolved, it is just a loose
 * handful of lights; once the puzzle is complete it remembers the heart.
 */
export default function Constellation({ solved, onOpen, className }: ConstellationProps) {
  const gradientId = useId().replace(/:/g, '')

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={
        solved
          ? 'Revisit The Constellation of Us'
          : 'A small, quietly glowing cluster of stars. Open the constellation puzzle.'
      }
      className={cn(
        'group relative block aspect-square cursor-pointer rounded-full transition-transform duration-500 hover:scale-105 active:scale-95',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'animate-pulse-glow pointer-events-none absolute inset-[16%] rounded-full blur-xl transition-opacity duration-500',
          solved ? 'opacity-85' : 'opacity-55 group-hover:opacity-100',
        )}
        style={{
          background: solved
            ? 'radial-gradient(circle, rgba(244,168,207,0.5) 0%, rgba(196,166,255,0.25) 48%, transparent 72%)'
            : 'radial-gradient(circle, rgba(196,166,255,0.42) 0%, rgba(255,213,154,0.16) 46%, transparent 72%)',
          ['--glow-duration' as string]: solved ? '3.8s' : '5.2s',
        }}
      />

      <svg viewBox="0 0 100 100" className="relative h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFD59A" />
            <stop offset="50%" stopColor="#F4A8CF" />
            <stop offset="100%" stopColor="#C4A6FF" />
          </linearGradient>
        </defs>

        {solved ? (
          <>
            <polygon
              points={HEART_POLYGON}
              fill="rgba(244,168,207,0.08)"
              stroke={`url(#${gradientId})`}
              strokeWidth="0.85"
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity="0.92"
              style={{ filter: 'drop-shadow(0 0 1.6px rgba(244,168,207,0.9))' }}
            />
            {CONSTELLATION_HEART_POINTS.map((star, index) => (
              <circle
                key={star.id}
                cx={star.x}
                cy={star.y}
                r={index === 0 ? 1.7 : 1.35}
                fill="#FFF5FF"
                style={{ filter: 'drop-shadow(0 0 2px rgba(255,213,154,1))' }}
              />
            ))}
          </>
        ) : (
          <>
            {CLUSTER_LINKS.map(([fromIndex, toIndex]) => {
              const from = CONSTELLATION_CLUSTER_POINTS[fromIndex]
              const to = CONSTELLATION_CLUSTER_POINTS[toIndex]
              return (
                <line
                  key={`${fromIndex}-${toIndex}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="rgba(196,166,255,0.24)"
                  strokeWidth="0.3"
                  strokeLinecap="round"
                />
              )
            })}
            {CONSTELLATION_CLUSTER_POINTS.map((point, index) => (
              <g key={index}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={index === 0 ? 4 : 2.5}
                  fill="rgba(196,166,255,0.15)"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={index === 0 ? 2.1 : 1.25 + (index % 3) * 0.25}
                  fill="#FFF5FF"
                  opacity={index === 0 ? 1 : 0.78 + (index % 3) * 0.07}
                  style={{
                    filter:
                      index === 0
                        ? 'drop-shadow(0 0 2.6px rgba(255,213,154,1)) drop-shadow(0 0 5px rgba(244,168,207,0.7))'
                        : 'drop-shadow(0 0 1.5px rgba(255,213,154,0.9))',
                  }}
                />
              </g>
            ))}
          </>
        )}
      </svg>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[20%] rounded-full border border-starlight/0 transition-colors duration-500 group-hover:border-starlight/15 group-focus-visible:border-lavender/40"
      />
    </button>
  )
}
