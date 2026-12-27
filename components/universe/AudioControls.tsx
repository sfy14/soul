'use client'

import { Music, Music2, Volume2, VolumeX } from 'lucide-react'
import { useEffect } from 'react'
import { audio } from '@/lib/ambient-audio'
import { useAudioState } from '@/lib/use-universe'
import { cn } from '@/lib/utils'
import { ui } from '@/lib/universe-content'

/** Quiet little sound controls: ambient music + interaction sounds. Never autoplays. */
export default function AudioControls({ className }: { className?: string }) {
  const { musicOn, sfxOn } = useAudioState()

  useEffect(() => {
    audio.hydratePrefs()
  }, [])

  return (
    <div
      className={cn(
        'flex items-center gap-0.5 rounded-full border border-starlight/15 bg-midnight/45 p-1 backdrop-blur-md',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => void audio.setMusic(!musicOn)}
        aria-pressed={musicOn}
        aria-label={musicOn ? ui.musicOn : 'Play ambient music'}
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300',
          musicOn
            ? 'bg-lavender/20 text-lavender shadow-[0_0_18px_-4px_rgba(196,166,255,0.9)]'
            : 'text-starlight/60 hover:bg-starlight/10 hover:text-starlight',
        )}
      >
        {musicOn ? (
          <Music2 className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <Music className="h-[18px] w-[18px]" aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        onClick={() => audio.setSfx(!sfxOn)}
        aria-pressed={sfxOn}
        aria-label={sfxOn ? ui.sfxOn : ui.sfxOff}
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300',
          sfxOn
            ? 'text-blush hover:bg-starlight/10'
            : 'text-starlight/40 hover:bg-starlight/10 hover:text-starlight/70',
        )}
      >
        {sfxOn ? (
          <Volume2 className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <VolumeX className="h-[18px] w-[18px]" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
