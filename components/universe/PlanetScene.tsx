'use client'

import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { withAlpha } from '@/lib/colors'
import { ui, type PlanetId } from '@/lib/universe-content'
import CosmicCanvas from './CosmicCanvas'
import { WorldParticles } from './CosmicEffects'
import Planet from './Planet'

export type SceneTheme = {
  top: string
  mid: string
  bottom: string
  aura: string
  accent: string
  /** Distant planet artwork drifting in the backdrop. */
  planet: { src: string; aura: string; className: string }
}

type PlanetSceneProps = {
  theme: SceneTheme
  mood?: PlanetId
  onBack: () => void
  children: ReactNode
}

/** Shared cosmic shell for the four planet worlds: themed sky, stars, back control. */
export default function PlanetScene({ theme, mood, onBack, children }: PlanetSceneProps) {
  return (
    <section className="relative min-h-[100svh] w-full overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden"
        style={{
          background: `radial-gradient(135% 105% at 50% 0%, ${theme.top} 0%, ${theme.mid} 44%, ${theme.bottom} 100%)`,
        }}
      >
        <Planet
          src={theme.planet.src}
          alt=""
          aura={theme.planet.aura}
          accent={theme.accent}
          float={false}
          glow={0.55}
          className={theme.planet.className}
          imageClassName="opacity-70"
        />

        <div
          className="animate-drift absolute -left-[16%] top-[4%] h-[60vh] w-[60vh] rounded-full opacity-55 mix-blend-screen blur-[95px]"
          style={{
            background: `radial-gradient(circle, ${withAlpha(theme.aura, 0.72)} 0%, transparent 68%)`,
            ['--drift-duration' as string]: '30s',
          }}
        />
        <div
          className="animate-drift absolute -right-[14%] bottom-[0%] h-[56vh] w-[56vh] rounded-full opacity-40 mix-blend-screen blur-[100px]"
          style={{
            background: `radial-gradient(circle, ${withAlpha(theme.accent, 0.65)} 0%, transparent 70%)`,
            ['--drift-duration' as string]: '36s',
            ['--drift-delay' as string]: '-9s',
          }}
        />

        <CosmicCanvas variant="stars" density={0.85} />

        {mood && <WorldParticles mood={mood} />}

        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(8,11,32,0.08) 0%, rgba(8,11,32,0.12) 45%, rgba(8,11,32,0.62) 100%)`,
          }}
        />
      </div>

      <header className="sticky top-0 z-30 flex items-center bg-[linear-gradient(180deg,rgba(8,11,32,0.6)_0%,rgba(8,11,32,0.18)_65%,transparent_100%)] px-5 py-4 pr-24 sm:px-8 sm:py-5">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2 rounded-full border border-starlight/15 bg-midnight/50 py-2 pl-3 pr-4 text-[11px] font-medium uppercase tracking-[0.18em] text-starlight/85 backdrop-blur-md transition-all duration-300 hover:border-blush/60 hover:text-white hover:shadow-[0_0_26px_-8px_rgba(244,168,207,0.8)]"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          {ui.backToGalaxy}
        </button>
      </header>

      <div className="relative z-10">{children}</div>
    </section>
  )
}
