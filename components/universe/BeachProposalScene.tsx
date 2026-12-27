'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { cn } from '@/lib/utils'

const PROPOSAL_VIDEO_SRC = '/video/proposal.mp4'

type Act = {
  id: string
  label: string
  src: string
  alt: string
  caption: string
  durationMs: number
  /** Gentle cinematic camera motion for each frame */
  from: { scale: number; x: string; y: string }
  to: { scale: number; x: string; y: string }
  /** Optional glowing sparkle position on the ring (percentage coords) */
  ringGlow?: { left: string; top: string }
  showHearts?: boolean
}

const ACTS: Act[] = [
  {
    id: 'walk',
    label: 'I',
    src: '/images/proposal-1-walk.jpg',
    alt: 'A couple holding hands on a quiet moonlit tropical beach with glowing lanterns and palm trees.',
    caption: 'Just an ordinary moonlit walk by the sea...',
    durationMs: 4400,
    from: { scale: 1.0, x: '0%', y: '0%' },
    to: { scale: 1.09, x: '-2%', y: '-1.5%' },
  },
  {
    id: 'kneel',
    label: 'II',
    src: '/images/proposal-2-kneel.jpg',
    alt: 'He kneels on the moonlit sand and opens a glowing velvet ring box as she gazes in surprise.',
    caption: 'Then suddenly, he paused... and time stood still.',
    durationMs: 4800,
    from: { scale: 1.02, x: '1.5%', y: '1%' },
    to: { scale: 1.12, x: '-1%', y: '-2%' },
    ringGlow: { left: '50.2%', top: '42.6%' },
  },
  {
    id: 'reaction',
    label: 'III',
    src: '/images/proposal-ghibli-scene.jpg',
    alt: 'A joyful close-up of her emotional reaction with happy eyes and hands raised to her heart as he holds up the glowing ring by the moonlit beach.',
    caption: 'And the prettiest “yes” in the entire universe.',
    durationMs: 6500,
    from: { scale: 1.01, x: '-0.8%', y: '0.5%' },
    to: { scale: 1.09, x: '0.8%', y: '-1.2%' },
    ringGlow: { left: '50.4%', top: '71.2%' },
    showHearts: true,
  },
]

const SPARKLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${8 + ((i * 23.7) % 84)}%`,
  top: `${12 + ((i * 31.3) % 72)}%`,
  size: 2.5 + (i % 3) * 1.6,
  delay: (i * 0.45) % 4,
  duration: 2.6 + (i % 4) * 0.65,
  color: i % 3 === 0 ? '#FFD59A' : i % 3 === 1 ? '#F4A8CF' : '#FFF5FF',
}))

const FLOATING_HEARTS = [
  { left: '41%', delay: 0.4, drift: -18, scale: 0.9 },
  { left: '48%', delay: 1.1, drift: 16, scale: 0.72 },
  { left: '55%', delay: 1.9, drift: -10, scale: 0.8 },
  { left: '38%', delay: 2.6, drift: 12, scale: 0.62 },
]

export default function BeachProposalScene() {
  const [actIndex, setActIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [runKey, setRunKey] = useState(0)
  const [videoAvailable, setVideoAvailable] = useState(false)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()

  // Automatically switch to a real animated video if /public/video/proposal.mp4 exists
  useEffect(() => {
    let active = true
    fetch(PROPOSAL_VIDEO_SRC, { method: 'HEAD' })
      .then((res) => {
        if (active && res.ok) setVideoAvailable(true)
      })
      .catch(() => {
        // No video uploaded yet — stay on the animated 3-act fallback.
      })
    return () => {
      active = false
    }
  }, [])

  const act = ACTS[actIndex]

  const goTo = useCallback((nextIndex: number) => {
    const clamped = ((nextIndex % ACTS.length) + ACTS.length) % ACTS.length
    setActIndex(clamped)
    setRunKey((k) => k + 1)
    if (clamped === 1) audio.chime(783.99)
    else if (clamped === 2) audio.celebrate()
    else audio.chime(659.25)
  }, [])

  // Auto-advance through Acts I -> II -> III so the surprise unfolds gently
  useEffect(() => {
    if (videoAvailable || !playing || actIndex >= ACTS.length - 1) return
    const timer = window.setTimeout(() => {
      goTo(actIndex + 1)
    }, act.durationMs)
    return () => window.clearTimeout(timer)
  }, [videoAvailable, playing, actIndex, act.durationMs, goTo])

  const replay = () => {
    setActIndex(0)
    setPlaying(true)
    setRunKey((k) => k + 1)
    audio.sparkle()
  }

  if (videoAvailable) {
    return (
      <div className="relative w-full">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.8rem] border border-starlight/18 bg-[#090b22] shadow-[0_32px_95px_-28px_rgba(244,168,207,0.58)]">
          <video
            ref={videoRef}
            src={PROPOSAL_VIDEO_SRC}
            autoPlay
            playsInline
            muted
            loop
            onPlay={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              const el = videoRef.current
              if (!el) return
              if (el.paused) void el.play()
              else el.pause()
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-starlight/15 bg-midnight/50 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-lavender/85 transition-colors hover:border-gold/55 hover:text-gold"
          >
            {videoPlaying ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" /> Play
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              const el = videoRef.current
              if (!el) return
              el.currentTime = 0
              void el.play()
              audio.sparkle()
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:border-gold hover:bg-gold/20"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Replay
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full">
      {/* ---------- 16:9 cinematic 3D stage ---------- */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.8rem] border border-starlight/18 bg-[#090b22] shadow-[0_32px_95px_-28px_rgba(244,168,207,0.58)]">
        <AnimatePresence mode="sync">
          <motion.div
            key={`${act.id}-${runKey}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.3 : 1.05, ease: 'easeInOut' }}
          >
            <motion.div
              className="relative h-full w-full will-change-transform"
              initial={reduced ? { scale: 1, x: '0%', y: '0%' } : act.from}
              animate={reduced ? { scale: 1, x: '0%', y: '0%' } : act.to}
              transition={{ duration: act.durationMs / 1000 + 2.2, ease: 'easeOut' }}
            >
              <Image
                src={act.src}
                alt={act.alt}
                fill
                priority
                sizes="(min-width: 768px) 780px, 95vw"
                className="object-cover"
              />
            </motion.div>

            {/* Pulsing golden starlight flare over the diamond ring */}
            {act.ringGlow && !reduced && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: act.ringGlow.left, top: act.ringGlow.top }}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0.35, 1, 0.45], scale: [0.85, 1.35, 0.9] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="block h-12 w-12 rounded-full bg-[radial-gradient(circle,rgba(255,245,255,0.95)_0%,rgba(255,213,154,0.65)_32%,rgba(244,168,207,0.18)_62%,transparent_75%)] blur-[2px]" />
              </motion.span>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Soft twinkling ambient golden sparkles across the frame */}
        {!reduced && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {SPARKLES.map((s, idx) => (
              <motion.span
                key={idx}
                className="absolute rounded-full"
                style={{
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  background: s.color,
                  boxShadow: `0 0 12px 2px ${s.color}`,
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.85, 0], y: [0, -14] }}
                transition={{
                  duration: s.duration,
                  delay: s.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}

            {/* Gentle rising hearts during Act III (her emotional reaction) */}
            {act.showHearts &&
              FLOATING_HEARTS.map((h, i) => (
                <motion.svg
                  key={`heart-${i}`}
                  viewBox="0 0 24 24"
                  className="absolute bottom-[22%] h-5 w-5 text-blush drop-shadow-[0_0_12px_rgba(244,168,207,0.95)]"
                  style={{ left: h.left }}
                  fill="currentColor"
                  initial={{ opacity: 0, y: 0, x: 0, scale: 0.4 }}
                  animate={{
                    opacity: [0, 0.9, 0.8, 0],
                    y: [0, -120 - i * 18],
                    x: [0, h.drift],
                    scale: [0.4, h.scale, h.scale * 0.85],
                  }}
                  transition={{
                    duration: 3.6,
                    delay: h.delay,
                    repeat: Infinity,
                    repeatDelay: 1.2,
                    ease: 'easeOut',
                  }}
                >
                  <path d="M12 21s-6.7-4.35-9.5-8.4C.4 9.5 2.1 5.5 6.2 5.2c2.1-.15 3.9.95 5.8 3.1 1.9-2.15 3.7-3.25 5.8-3.1 4.1.3 5.8 4.3 3.7 7.4C18.7 16.65 12 21 12 21z" />
                </motion.svg>
              ))}
          </div>
        )}

        {/* Cinematic bottom gradient scrim + story caption */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(180deg,transparent_0%,rgba(8,11,32,0.55)_52%,rgba(8,11,32,0.88)_100%)]"
        />

        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center text-center sm:bottom-5">
          <AnimatePresence mode="wait">
            <motion.p
              key={act.id}
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif text-[clamp(1.05rem,2.3vw,1.45rem)] font-light italic text-starlight [text-shadow:0_2px_18px_rgba(8,11,32,0.95)]"
            >
              {act.caption}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Tiny progress bar along the bottom edge */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-[3px] gap-0.5 bg-starlight/10">
          {ACTS.map((item, idx) => (
            <div key={item.id} className="relative h-full flex-1 overflow-hidden bg-starlight/10">
              {idx < actIndex && <div className="h-full w-full bg-gold/90" />}
              {idx === actIndex && (
                <motion.div
                  key={`bar-${idx}-${runKey}-${playing}`}
                  className="h-full bg-[linear-gradient(90deg,#FFD59A,#F4A8CF)]"
                  initial={{ width: idx === ACTS.length - 1 ? '100%' : '0%' }}
                  animate={{ width: playing || idx === ACTS.length - 1 ? '100%' : '35%' }}
                  transition={{
                    duration: idx === ACTS.length - 1 ? 0.4 : item.durationMs / 1000,
                    ease: 'linear',
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Story controls ---------- */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            setPlaying(false)
            goTo(actIndex - 1)
          }}
          aria-label="Previous scene"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-starlight/15 bg-midnight/50 text-lavender/85 transition-colors hover:border-gold/55 hover:text-gold"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Proposal story scenes">
          {ACTS.map((item, idx) => {
            const active = idx === actIndex
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Scene ${item.label}: ${item.caption}`}
                onClick={() => {
                  setPlaying(idx < ACTS.length - 1)
                  goTo(idx)
                }}
                className={cn(
                  'rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] transition-all',
                  active
                    ? 'border border-gold/60 bg-gold/15 text-gold shadow-[0_0_16px_-4px_rgba(255,213,154,0.85)]'
                    : 'border border-starlight/12 bg-midnight/45 text-lavender/65 hover:text-starlight',
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setPlaying(false)
            goTo(actIndex + 1)
          }}
          aria-label="Next scene"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-starlight/15 bg-midnight/50 text-lavender/85 transition-colors hover:border-gold/55 hover:text-gold"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>

        {actIndex < ACTS.length - 1 ? (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause story' : 'Play story'}
            className="inline-flex items-center gap-1.5 rounded-full border border-starlight/15 bg-midnight/50 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-lavender/80 transition-colors hover:border-gold/55 hover:text-gold"
          >
            {playing ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" /> Play
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={replay}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:border-gold hover:bg-gold/20"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Replay story
          </button>
        )}
      </div>
    </div>
  )
}
