'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Pencil, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { audio } from '@/lib/ambient-audio'
import { finale, resetJourney, wishJar } from '@/lib/universe-content'
import CosmicCanvas from './CosmicCanvas'
import GlowButton from './GlowButton'
import KeepsakeCardButton from './KeepsakeCard'

const GOLD_MOTES = [
  { left: '12%', bottom: '18%', size: 4, delay: '0s', duration: '9s' },
  { left: '24%', bottom: '34%', size: 2.5, delay: '-2s', duration: '11s' },
  { left: '68%', bottom: '22%', size: 3.5, delay: '-4s', duration: '10s' },
  { left: '82%', bottom: '40%', size: 2.5, delay: '-1s', duration: '12s' },
  { left: '46%', bottom: '12%', size: 3, delay: '-6s', duration: '13s' },
  { left: '90%', bottom: '14%', size: 3, delay: '-3s', duration: '9s' },
]

type Countdown = { days: number; hours: number; minutes: number; seconds: number; arrived: boolean }

function getCountdown(yearStr: string): Countdown | null {
  const year = Number(yearStr)
  if (!Number.isFinite(year)) return null
  const target = new Date(year, 0, 1, 0, 0, 0).getTime()
  const diff = target - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true }
  const totalSeconds = Math.floor(diff / 1000)
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    arrived: false,
  }
}

export default function Hello2027({
  onRestart,
  onResetProgress,
  wish = null,
  onSaveWish,
  onSecretTap,
}: {
  onRestart: () => void
  onResetProgress?: () => void
  wish?: string | null
  onSaveWish?: (wish: string | null) => void
  onSecretTap?: () => void
}) {
  const [replayKey, setReplayKey] = useState(0)
  const [countdown, setCountdown] = useState<Countdown | null>(null)
  const [editingWish, setEditingWish] = useState(false)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [draftWish, setDraftWish] = useState(wish ?? '')
  const letterRef = useRef<HTMLDivElement>(null)
  const tapRef = useRef({ count: 0, timer: 0 })
  const reduced = useReducedMotion()

  useEffect(() => {
    setCountdown(getCountdown(finale.year))
    const timer = window.setInterval(() => {
      setCountdown(getCountdown(finale.year))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    setDraftWish(wish ?? '')
  }, [wish])

  const submitWish = (event: FormEvent) => {
    event.preventDefault()
    const clean = draftWish.trim()
    if (!clean || !onSaveWish) return
    onSaveWish(clean)
    setEditingWish(false)
    audio.celebrate()
  }

  const handleFooterTap = () => {
    if (!onSecretTap) return
    window.clearTimeout(tapRef.current.timer)
    tapRef.current.count += 1
    if (tapRef.current.count >= 2) {
      tapRef.current.count = 0
      onSecretTap()
      return
    }
    tapRef.current.timer = window.setTimeout(() => {
      tapRef.current.count = 0
    }, 1500)
  }

  const replayLetter = () => {
    audio.sparkle()
    setReplayKey((key) => key + 1)
    window.setTimeout(() => {
      letterRef.current?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      })
    }, 80)
  }

  return (
    <section aria-label="Hello, 2027" className="relative min-h-[100svh] w-full overflow-x-clip">
      {/* ---------- pinned cosmic sunrise ---------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden"
      >
        <motion.div
          key={`backdrop-${replayKey}`}
          className="absolute inset-0"
          initial={{ scale: 1.14, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduced ? 0.6 : 3.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <Image
            src="/images/finale-sunrise.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_42%]"
          />
        </motion.div>

        {/* keeps the words readable while the warmth comes through */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,11,32,0.86)_0%,rgba(14,14,44,0.58)_26%,rgba(40,24,58,0.26)_52%,rgba(46,22,48,0.52)_100%)]" />
        <CosmicCanvas variant="stars" density={0.4} className="opacity-60" />

        <div
          className="animate-pulse-glow absolute inset-x-0 bottom-0 h-[58vh] opacity-70"
          style={{
            background:
              'radial-gradient(52% 62% at 50% 100%, rgba(255,213,154,0.55) 0%, rgba(244,168,207,0.18) 48%, transparent 72%)',
            ['--glow-duration' as string]: '8s',
          }}
        />

        {GOLD_MOTES.map((mote, index) => (
          <span
            key={index}
            className="animate-float absolute rounded-full bg-gold"
            style={{
              left: mote.left,
              bottom: mote.bottom,
              width: mote.size,
              height: mote.size,
              boxShadow: '0 0 12px 3px rgba(255,213,154,0.75)',
              ['--float-duration' as string]: mote.duration,
              ['--float-delay' as string]: mote.delay,
            }}
          />
        ))}
      </div>

      {/* ---------- hero ---------- */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-4xl flex-col items-center justify-center px-5 pb-16 pt-28 text-center sm:px-8">
        <motion.p
          key={`hello-${replayKey}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: reduced ? 0 : 0.35 }}
          className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.36em] text-gold/90"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          Hello,
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
        </motion.p>

        <motion.p
          key={`year-${replayKey}`}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.16, filter: 'blur(18px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: reduced ? 0.6 : 2, delay: reduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="text-dawn mt-2 font-serif text-[clamp(6rem,24vw,14.5rem)] font-medium leading-[0.9] tracking-[-0.03em] [filter:drop-shadow(0_0_50px_rgba(255,213,154,0.45))]"
        >
          {finale.year}
        </motion.p>

        <motion.h1
          key={`headline-${replayKey}`}
          initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: reduced ? 0.5 : 1.4, delay: reduced ? 0 : 1.05, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 max-w-2xl text-balance font-serif text-[clamp(2rem,4.6vw,3.6rem)] font-medium leading-[1.08] text-starlight [text-shadow:0_2px_30px_rgba(8,11,32,0.8)]"
        >
          {finale.headline}
        </motion.h1>

        <motion.p
          key={`supporting-${replayKey}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.5 : 1.3, delay: reduced ? 0 : 1.45 }}
          className="mt-5 max-w-xl text-balance text-base leading-relaxed text-starlight/85 [text-shadow:0_2px_20px_rgba(8,11,32,0.9)] sm:text-lg"
        >
          {finale.supporting}
        </motion.p>

        {countdown && !countdown.arrived && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: reduced ? 0 : 1.75 }}
            className="mt-7 inline-flex items-center gap-3 rounded-full border border-gold/25 bg-midnight/50 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-gold/90 tabular-nums backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>
              {countdown.days}d · {countdown.hours.toString().padStart(2, '0')}h ·{' '}
              {countdown.minutes.toString().padStart(2, '0')}m ·{' '}
              {countdown.seconds.toString().padStart(2, '0')}s until {finale.year}
            </span>
          </motion.div>
        )}

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: reduced ? 0 : 2.2 }}
          className="mt-12 text-[10px] font-medium uppercase tracking-[0.3em] text-starlight/55"
        >
          A little letter waits below
        </motion.p>
      </div>

      {/* ---------- letter ---------- */}
      <div
        ref={letterRef}
        className="relative z-10 mx-auto w-full max-w-3xl scroll-mt-6 px-5 pb-28 pt-16 text-center sm:px-8 sm:pt-24"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-8 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/60" />
          <Sparkles className="h-4 w-4 text-gold" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/60" />
        </div>

        <motion.h2
          key={`letter-heading-${replayKey}`}
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduced ? 0.4 : 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-balance font-serif text-[clamp(1.65rem,3.3vw,2.65rem)] font-medium leading-[1.12] text-starlight [text-shadow:0_2px_26px_rgba(8,11,32,0.85)]"
        >
          {finale.letterHeading}
        </motion.h2>

        <div
          key={`letter-body-${replayKey}`}
          className="mx-auto mt-10 max-w-2xl rounded-[2.4rem] border border-starlight/10 bg-[radial-gradient(120%_100%_at_50%_0%,rgba(255,245,255,0.12),rgba(8,11,32,0.28)_70%)] px-6 py-10 backdrop-blur-[3px] sm:px-12 sm:py-12"
        >
          {finale.letter.map((line, index) => (
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 16, filter: 'blur(7px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: reduced ? 0.4 : 1.1,
                delay: reduced ? 0 : index * 0.24,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={
                index === 0
                  ? 'text-balance font-hand text-[clamp(1.5rem,2.9vw,2rem)] leading-[1.45] text-starlight'
                  : 'mt-5 text-balance font-hand text-[clamp(1.5rem,2.9vw,2rem)] leading-[1.45] text-starlight/92'
              }
            >
              {line}
            </motion.p>
          ))}

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: reduced ? 0.4 : 1.1,
              delay: reduced ? 0 : finale.letter.length * 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-9 text-right font-hand text-[clamp(1.7rem,3.2vw,2.3rem)] leading-tight text-gold [text-shadow:0_0_24px_rgba(255,213,154,0.55)]"
          >
            {finale.signature}
          </motion.p>
        </div>

        {/* ---------- leave a wish for 2027 jar ---------- */}
        <div className="mx-auto mt-12 max-w-xl rounded-[2rem] border border-gold/20 bg-[radial-gradient(120%_120%_at_50%_0%,rgba(255,213,154,0.14),rgba(8,11,32,0.45)_72%)] px-6 py-8 backdrop-blur-md sm:px-9">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-gold/85">
            {wishJar.eyebrow}
          </p>
          <h3 className="mt-2 font-serif text-2xl font-medium text-starlight sm:text-3xl">
            {wishJar.title}
          </h3>
          <AnimatePresence mode="wait">
            {wish && !editingWish ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-5"
              >
                <p className="font-hand text-3xl leading-snug text-gold">“{wish}”</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-lavender/75">
                  <Check className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  {wishJar.savedLabel}
                </p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => setEditingWish(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-starlight/15 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-lavender/80 transition-colors hover:border-gold/50 hover:text-starlight"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    {wishJar.editLabel}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={submitWish}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-4"
              >
                <p className="text-sm text-lavender/75">{wishJar.subtitle}</p>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={draftWish}
                  onChange={(event) => setDraftWish(event.target.value)}
                  placeholder={wishJar.placeholder}
                  className="mt-4 w-full resize-none rounded-2xl border border-starlight/18 bg-midnight/60 px-4 py-3 text-center font-hand text-2xl text-starlight placeholder:text-lavender/40 focus:border-gold/60"
                />
                <div className="mt-4">
                  <GlowButton
                    variant="warm"
                    type="submit"
                    disabled={!draftWish.trim()}
                    className="px-6 py-2.5 text-sm"
                  >
                    {wishJar.saveLabel}
                  </GlowButton>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-12 flex flex-col flex-wrap items-center justify-center gap-4 sm:flex-row">
          <GlowButton variant="warm" onClick={replayLetter} className="px-7 py-3.5">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {finale.replayLabel}
          </GlowButton>
          <KeepsakeCardButton wish={wish} />
          <GlowButton variant="ghost" onClick={onRestart} className="px-7 py-3.5">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {finale.restartLabel}
          </GlowButton>
        </div>

        <button
          type="button"
          onClick={handleFooterTap}
          className="mt-14 cursor-default pb-3 text-[10px] font-medium uppercase tracking-[0.28em] text-starlight/45 transition-colors hover:text-starlight/75"
        >
          {finale.year} · our little universe · #SOUL
        </button>

        {onResetProgress && (
          <div className="pb-4">
            <AnimatePresence mode="wait">
              {confirmingReset ? (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-starlight/15 bg-midnight/60 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-lavender/75 backdrop-blur-md"
                >
                  <span>{resetJourney.prompt}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingReset(false)
                      onResetProgress()
                    }}
                    className="font-semibold text-blush transition-colors hover:text-white"
                  >
                    {resetJourney.confirm}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="text-lavender/60 transition-colors hover:text-starlight"
                  >
                    {resetJourney.cancel}
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  key="trigger"
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setConfirmingReset(true)}
                  className="text-[10px] uppercase tracking-[0.22em] text-starlight/30 underline-offset-4 transition-colors hover:text-lavender/70 hover:underline"
                >
                  {resetJourney.label}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  )
}
