'use client'

import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type GlowButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'solid' | 'ghost' | 'warm'
  size?: 'md' | 'lg'
}

/** The luminous pill used for primary moments, with a living gradient sheen. */
export default function GlowButton({
  variant = 'solid',
  size = 'lg',
  className,
  children,
  type = 'button',
  ...props
}: GlowButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-sans font-medium tracking-wide transition-transform duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60',
        size === 'lg' ? 'px-8 py-3.5 text-sm sm:text-base' : 'px-5 py-2.5 text-sm',
        variant === 'solid' &&
          'animate-aurora text-midnight shadow-[0_0_36px_-4px_rgba(244,168,207,0.75)] hover:shadow-[0_0_52px_-2px_rgba(244,168,207,0.95)]',
        variant === 'solid' &&
          'bg-[linear-gradient(110deg,#ffd59a_0%,#f4a8cf_35%,#c4a6ff_70%,#f4a8cf_100%)]',
        variant === 'warm' &&
          'animate-aurora text-midnight shadow-[0_0_46px_-4px_rgba(255,213,154,0.85)] hover:shadow-[0_0_64px_-2px_rgba(255,213,154,1)]',
        variant === 'warm' &&
          'bg-[linear-gradient(110deg,#fff5ff_0%,#ffd59a_40%,#f4a8cf_78%,#ffd59a_100%)]',
        variant === 'ghost' &&
          'border border-starlight/30 bg-midnight/40 text-starlight backdrop-blur-md hover:border-lavender/70 hover:bg-midnight/60 hover:shadow-[0_0_28px_-8px_rgba(196,166,255,0.75)]',
        className,
      )}
      {...props}
    >
      {variant !== 'ghost' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_25%,rgba(255,255,255,0.55)_50%,transparent_75%)] opacity-60 mix-blend-overlay animate-aurora"
          style={{ ['--aurora-duration' as string]: '7s' }}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  )
}
