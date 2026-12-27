'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Pause, Play, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { surprises } from '@/lib/universe-content'
import BeachProposalScene from '../BeachProposalScene'
import Overlay from '../Overlay'

type ModalProps = { open: boolean; onClose: () => void }

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

/** Surprise 1 — the wish hidden in a shooting star. */
export function WishModal({ open, onClose }: ModalProps) {
  return (
    <Overlay
      open={open}
      onClose={onClose}
      label={surprises.shootingStar.title}
      aura="#FFD59A"
      className="max-w-2xl text-center"
    >
      <div className="flex flex-col items-center">
        <div className="animate-float relative flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full blur-xl"
            style={{ background: 'radial-gradient(circle, rgba(255,213,154,0.85), transparent 70%)' }}
          />
          <span
            aria-hidden="true"
            className="h-[2px] w-24 -rotate-[28deg] rounded-full"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,245,255,0.95))',
              boxShadow: '0 0 18px 3px rgba(255,213,154,0.7)',
            }}
          />
          <Sparkles className="relative h-6 w-6 text-gold" aria-hidden="true" />
        </div>
        <p className="mt-7 text-[11px] font-medium uppercase tracking-[0.32em] text-gold/85">
          A wish for 2027
        </p>
        <h2 className="mt-4 font-serif text-3xl font-medium text-starlight sm:text-4xl">
          {surprises.shootingStar.title}
        </h2>
        <p className="mt-5 max-w-xl text-balance font-serif text-[clamp(1.4rem,3.2vw,2.2rem)] font-light italic leading-relaxed text-blush">
          {surprises.shootingStar.message}
        </p>
      </div>
    </Overlay>
  )
}

/** Surprise 3 — the floating envelope unfolds into a handwritten letter. */
export function LetterModal({ open, onClose }: ModalProps) {
  const reduced = useReducedMotion()
  const letter = surprises.letter

  return (
    <Overlay open={open} onClose={onClose} label={letter.title} aura="#F4A8CF" className="max-w-2xl">
      <motion.div
        className="text-center"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, rotate: -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-blush/80">
          {letter.subtitle}
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium text-starlight sm:text-4xl">{letter.title}</h2>

        <motion.div
          className="mx-auto mt-9 max-w-xl text-left"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.22, delayChildren: 0.25 } } }}
        >
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0, transition: { duration: 0.7 } },
            }}
            className="font-hand text-3xl text-blush"
          >
            {letter.salutation}
          </motion.p>
          {letter.body.map((paragraph, index) => (
            <motion.p
              key={index}
              variants={{
                hidden: { opacity: 0, y: 12, filter: 'blur(6px)' },
                show: {
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                  transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              className="mt-4 font-hand text-[1.55rem] leading-[1.4] text-starlight/95 sm:text-[1.7rem]"
            >
              {paragraph}
            </motion.p>
          ))}
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0, transition: { duration: 0.8 } },
            }}
            className="mt-6 text-right font-hand text-3xl text-gold"
          >
            {letter.signature}
          </motion.p>
        </motion.div>
      </motion.div>
    </Overlay>
  )
}

/** Surprise 4 — a voice note in a luminous little player. */
export function VoiceModal({ open, onClose }: ModalProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failed, setFailed] = useState(false)
  const voice = surprises.voice

  useEffect(() => {
    if (open) return
    const el = audioRef.current
    if (el) {
      el.pause()
      el.currentTime = 0
    }
    setPlaying(false)
    setCurrent(0)
    setFailed(false)
  }, [open])

  const toggle = async () => {
    const el = audioRef.current
    if (!el || failed) return
    if (playing) {
      el.pause()
      return
    }
    try {
      await el.play()
    } catch {
      setFailed(true)
    }
  }

  const progress = duration > 0 ? Math.min(100, (current / duration) * 100) : 0

  return (
    <Overlay open={open} onClose={onClose} label={voice.title} aura="#7DADFF" className="max-w-lg text-center">
      <div className="flex flex-col items-center">
        <div className="animate-float relative flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="animate-pulse-glow absolute inset-0 rounded-full blur-xl"
            style={{ background: 'radial-gradient(circle, rgba(125,173,255,0.85), transparent 70%)' }}
          />
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-electric/60 bg-midnight/60 text-electric backdrop-blur-sm">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <h2 className="mt-6 font-serif text-3xl font-medium text-starlight sm:text-4xl">{voice.title}</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-lavender/80">{voice.subtitle}</p>

        <div className="mt-8 w-full rounded-[2rem] border border-starlight/12 bg-[radial-gradient(120%_120%_at_50%_0%,rgba(125,173,255,0.18),rgba(8,11,32,0.35))] px-5 py-7 sm:px-8">
          <div className="flex h-12 items-center justify-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: 32 }, (_, index) => (
              <span
                key={index}
                className={`w-[3px] origin-center rounded-full bg-[linear-gradient(180deg,#C4A6FF,#7DADFF)] ${playing ? 'animate-eq' : ''}`}
                style={{
                  height: `${22 + ((index * 37) % 58)}%`,
                  opacity: current / (duration || 1) > index / 32 || playing ? 0.95 : 0.4,
                  ['--eq-duration' as string]: `${0.7 + (index % 5) * 0.14}s`,
                  ['--eq-delay' as string]: `${index * 0.035}s`,
                }}
              />
            ))}
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="relative shrink-0">
              {playing && (
                <>
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 rounded-full border border-electric/55"
                    initial={{ scale: 0.9, opacity: 0.85 }}
                    animate={{ scale: 1.55, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                  />
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 rounded-full border border-lavender/45"
                    initial={{ scale: 0.9, opacity: 0.7 }}
                    animate={{ scale: 1.85, opacity: 0 }}
                    transition={{ duration: 1.9, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
                  />
                </>
              )}
              <button
                type="button"
                onClick={toggle}
                disabled={failed}
                aria-label={playing ? 'Pause the recording' : 'Play the recording'}
                className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(120deg,#FFF5FF,#C4A6FF_45%,#7DADFF)] text-midnight shadow-[0_0_30px_-6px_rgba(125,173,255,0.95)] transition-transform duration-300 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {playing ? (
                  <Pause className="h-5 w-5" aria-hidden="true" fill="currentColor" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5" aria-hidden="true" fill="currentColor" />
                )}
              </button>
            </div>

            <div className="min-w-0 flex-1 text-left">
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 0}
                step={0.1}
                value={Math.min(current, duration || 0)}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  setCurrent(next)
                  if (audioRef.current) audioRef.current.currentTime = next
                }}
                disabled={!duration || failed}
                aria-label="Seek within the recording"
                className="h-1.5 w-full cursor-pointer accent-lavender disabled:cursor-not-allowed"
                style={{
                  background: `linear-gradient(90deg, #C4A6FF ${progress}%, rgba(255,245,255,0.16) ${progress}%)`,
                }}
              />
              <div className="mt-2 flex justify-between text-[11px] tabular-nums text-lavender/70">
                <span>{formatTime(current)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          </div>
        </div>

        {(failed || voice.caption) && (
          <p className="mt-5 max-w-md text-xs leading-relaxed text-lavender/55">
            {failed
              ? `The recording could not be loaded. Add your audio file at ${voice.src}`
              : voice.caption}
          </p>
        )}

        <audio
          ref={audioRef}
          src={voice.src}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onEnded={(event) => {
            setPlaying(false)
            setCurrent(0)
            event.currentTarget.currentTime = 0
          }}
          onError={() => setFailed(true)}
        />
      </div>
    </Overlay>
  )
}

/** Surprise 5 — the message hiding on the invisible planet. */
export function InvisiblePlanetModal({ open, onClose }: ModalProps) {
  return (
    <Overlay
      open={open}
      onClose={onClose}
      label={surprises.invisible.title}
      aura="#8B68CF"
      className="max-w-xl text-center"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex h-24 w-24 items-center justify-center" aria-hidden="true">
          <span
            className="animate-pulse-glow absolute inset-0 rounded-full blur-2xl"
            style={{ background: 'radial-gradient(circle, rgba(196,166,255,0.8), transparent 70%)' }}
          />
          <span
            className="relative h-12 w-12 -rotate-[18deg] rounded-full"
            style={{
              background:
                'radial-gradient(circle at 34% 30%, #FFF5FF 0%, #C4A6FF 30%, #6A4BB5 62%, #241544 100%)',
              boxShadow: '0 0 30px 6px rgba(196,166,255,0.55)',
            }}
          />
          <span className="absolute left-1/2 top-1/2 h-20 w-7 -translate-x-1/2 -translate-y-1/2 -rotate-[24deg] rounded-[50%] border border-lavender/50" />
        </div>
        <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.32em] text-lavender/75">
          A hidden little world
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium text-starlight sm:text-4xl">
          {surprises.invisible.title}
        </h2>
        <p className="mt-5 max-w-lg text-balance font-serif text-[clamp(1.25rem,2.6vw,1.75rem)] font-light italic leading-relaxed text-lavender">
          {surprises.invisible.message}
        </p>
      </div>
    </Overlay>
  )
}

/** Surprise 6 — a hidden twilight beach proposal scene. */
export function ProposalModal({ open, onClose }: ModalProps) {
  const proposal = surprises.proposal
  return (
    <Overlay
      open={open}
      onClose={onClose}
      label={proposal.title}
      aura="#FFD59A"
      className="max-w-3xl text-center"
    >
      <div className="flex flex-col items-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold/85">
          {proposal.eyebrow}
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium text-starlight sm:text-4xl">
          {proposal.title}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-lavender/80">
          {proposal.subtitle}
        </p>

        <div className="mt-6 w-full">
          <BeachProposalScene />
        </div>

        <p className="mt-6 max-w-xl text-balance font-serif text-[clamp(1.18rem,2.3vw,1.5rem)] font-light italic leading-relaxed text-blush">
          {proposal.message}
        </p>
        <p className="mt-3 font-hand text-2xl text-gold">{proposal.signature}</p>
      </div>
    </Overlay>
  )
}

/** Bonus reward modal unlocked when all 6 hidden secrets are found. */
export function SecretKeeperModal({ open, onClose }: ModalProps) {
  const keeper = surprises.secretKeeper
  return (
    <Overlay
      open={open}
      onClose={onClose}
      label={keeper.title}
      aura="#FFD59A"
      className="max-w-xl text-center"
    >
      <div className="flex flex-col items-center">
        <div className="animate-float relative flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="animate-pulse-glow absolute inset-0 rounded-full blur-xl"
            style={{ background: 'radial-gradient(circle, rgba(255,213,154,0.9), transparent 70%)' }}
          />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-gold/70 bg-gold/15 text-gold shadow-[0_0_28px_rgba(255,213,154,0.85)]">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.32em] text-gold/85">
          {keeper.eyebrow}
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium text-starlight sm:text-4xl">
          {keeper.title}
        </h2>
        <p className="mt-5 max-w-lg text-balance font-serif text-[clamp(1.22rem,2.4vw,1.65rem)] font-light italic leading-relaxed text-blush">
          {keeper.message}
        </p>
        <p className="mt-5 font-hand text-3xl text-gold">{keeper.signature}</p>
      </div>
    </Overlay>
  )
}
