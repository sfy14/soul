'use client'

import { Check, Mail } from 'lucide-react'
import { cn } from '@/lib/utils'

type SecretObjectProps = {
  onOpen: () => void
  found: boolean
  className?: string
  labelPlacement?: 'below' | 'above'
}

function Caption({ children, found }: { children: string; found: boolean }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute left-1/2 top-full mt-1.5 w-max -translate-x-1/2 text-[10px] uppercase tracking-[0.22em] transition-opacity duration-300',
        found ? 'text-gold/80' : 'text-lavender/55 group-hover:text-starlight',
      )}
    >
      {children}
    </span>
  )
}

/** Surprise 3 — a little floating envelope with an animated letter inside. */
export function NoteObject({ onOpen, found, className }: SecretObjectProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={found ? 'Read the little love note again' : 'Open the hidden love note'}
      className={cn(
        'group animate-float-slow relative flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-500 hover:scale-110',
        found
          ? 'border-gold/50 bg-gold/10 text-gold shadow-[0_0_26px_-6px_rgba(255,213,154,0.9)]'
          : 'animate-pulse-glow border-blush/45 bg-midnight/40 text-blush shadow-[0_0_26px_-6px_rgba(244,168,207,0.85)] backdrop-blur-sm hover:border-blush hover:text-starlight',
        className,
      )}
      style={{ ['--float-duration' as string]: '9s', ['--glow-duration' as string]: '4s' }}
    >
      <Mail className="h-5 w-5" aria-hidden="true" />
      {found && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-midnight">
          <Check className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={3} />
        </span>
      )}
      <Caption found={found}>a little note</Caption>
    </button>
  )
}

/** Surprise 4 — a glowing audio capsule transmitting a voice note. */
export function VoiceCapsuleObject({ onOpen, found, className }: SecretObjectProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={found ? 'Listen to the voice from another galaxy again' : 'Open the voice from another galaxy'}
      className={cn(
        'group animate-float-slow relative flex h-11 w-[76px] items-center justify-center gap-[3px] rounded-full border transition-all duration-500 hover:scale-110',
        found
          ? 'border-electric/60 bg-electric/10 text-electric shadow-[0_0_26px_-6px_rgba(125,173,255,0.95)]'
          : 'border-electric/40 bg-midnight/40 text-electric shadow-[0_0_24px_-6px_rgba(125,173,255,0.8)] backdrop-blur-sm hover:border-electric hover:text-starlight',
        className,
      )}
      style={{ ['--float-duration' as string]: '11s', ['--float-delay' as string]: '-3s' }}
    >
      <span aria-hidden="true" className="flex items-end gap-[3px]">
        {[6, 14, 9, 17, 7, 12, 5].map((height, index) => (
          <span
            key={index}
            className="w-[2.5px] rounded-full bg-current opacity-90"
            style={{ height }}
          />
        ))}
      </span>
      {found && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-electric text-midnight">
          <Check className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={3} />
        </span>
      )}
      <Caption found={found}>a voice</Caption>
    </button>
  )
}

/** Surprise 5 — an almost invisible little planet. */
export function HiddenPlanetObject({ onOpen, found, className }: SecretObjectProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={found ? 'Visit the invisible planet again' : 'A tiny hidden planet'}
      className={cn(
        'group relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-500',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'animate-float relative block h-5 w-5 rounded-full transition-all duration-500 group-hover:scale-125',
          found ? 'opacity-95' : 'opacity-45 group-hover:opacity-100',
        )}
        style={{
          background: 'radial-gradient(circle at 34% 30%, #FFF5FF 0%, #C4A6FF 32%, #5B3F9E 68%, #241544 100%)',
          boxShadow: found
            ? '0 0 18px 4px rgba(196,166,255,0.75)'
            : '0 0 14px 2px rgba(196,166,255,0.4)',
        }}
      />
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 block h-9 w-3.5 -translate-x-1/2 -translate-y-1/2 -rotate-[24deg] rounded-[50%] border border-lavender/45"
      />
      {found && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-lavender text-midnight">
          <Check className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={3} />
        </span>
      )}
      <Caption found={found}>something tiny</Caption>
    </button>
  )
}

/** Surprise 6 — a delicate glowing promise ring hiding near the stars. */
export function PromiseRingObject({ onOpen, found, className }: SecretObjectProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={found ? 'Revisit the beach proposal moment' : 'Open a quiet hidden promise'}
      className={cn(
        'group animate-float-slow relative flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-500 hover:scale-110',
        found
          ? 'border-gold/65 bg-gold/12 text-gold shadow-[0_0_26px_-4px_rgba(255,213,154,0.95)]'
          : 'animate-pulse-glow border-gold/40 bg-midnight/45 text-gold/85 shadow-[0_0_22px_-6px_rgba(255,213,154,0.8)] backdrop-blur-sm hover:border-gold hover:text-starlight',
        className,
      )}
      style={{ ['--float-duration' as string]: '10s', ['--float-delay' as string]: '-2s' }}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <circle cx="12" cy="14" r="6" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12 3.5L13.2 6.8L16.5 8L13.2 9.2L12 12.5L10.8 9.2L7.5 8L10.8 6.8L12 3.5Z"
          fill="#FFF5FF"
        />
      </svg>
      {found && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-midnight">
          <Check className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={3} />
        </span>
      )}
      <Caption found={found}>a promise</Caption>
    </button>
  )
}
