'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Lightbulb, RotateCcw } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { audio } from '@/lib/ambient-audio'
import {
  CONSTELLATION_CLUSTER_POINTS,
  CONSTELLATION_SEQUENCE,
  HEART_SEQUENCE_LENGTH,
  describeStarPosition,
  getConstellationStar,
} from '@/lib/constellation-puzzle'
import { surprises } from '@/lib/universe-content'
import { cn } from '@/lib/utils'
import GlowButton from './GlowButton'
import ConstellationBackdrop from './constellation/ConstellationBackdrop'
import CursorTrail from './constellation/CursorTrail'
import PuzzleBoard from './constellation/PuzzleBoard'

type Stage = 'intro' | 'playing' | 'solved'
type FeedbackTone = 'neutral' | 'hint' | 'wrong'

type ConstellationPuzzleProps = {
  open: boolean
  solved: boolean
  onSolved: () => void
  onClose: () => void
}

const REVEAL_TIMINGS = {
  burstEnd: 2400,
  firstLine: 1700,
  secondLine: 3300,
  surpriseButton: 4900,
}

const pillButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-starlight/20 bg-midnight/45 px-4 py-2.5 text-xs font-medium tracking-wide text-starlight/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-lavender/60 hover:bg-midnight/65 hover:shadow-[0_0_26px_-8px_rgba(196,166,255,0.75)] active:translate-y-0 active:scale-[0.98]'

function OpeningCluster() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-24 w-24 sm:h-28 sm:w-28">
      <div
        className="animate-pulse-glow absolute inset-1 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(196,166,255,0.5) 0%, rgba(244,168,207,0.2) 48%, transparent 72%)',
          ['--glow-duration' as string]: '5.2s',
        }}
      />
      {CONSTELLATION_CLUSTER_POINTS.map((point, index) => (
        <span
          key={index}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
        >
          <span
            className={cn(
              'animate-twinkle-soft block rounded-full bg-starlight',
              index === 0 ? 'h-2 w-2' : 'h-1.5 w-1.5',
            )}
            style={{
              boxShadow:
                '0 0 12px 3px rgba(255,213,154,0.78), 0 0 24px 8px rgba(196,166,255,0.35)',
              ['--twinkle-duration' as string]: `${3.2 + (index % 4) * 0.6}s`,
              ['--twinkle-delay' as string]: `${-index * 0.6}s`,
            }}
          />
        </span>
      ))}
    </div>
  )
}

export default function ConstellationPuzzle({
  open,
  solved,
  onSolved,
  onClose,
}: ConstellationPuzzleProps) {
  const copy = surprises.constellation
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const [stage, setStage] = useState<Stage>('intro')
  const [connected, setConnected] = useState<string[]>([])
  const [wrongId, setWrongId] = useState<string | null>(null)
  const [hintId, setHintId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState('')
  const [tone, setTone] = useState<FeedbackTone>('neutral')
  const [burst, setBurst] = useState(false)
  const [revealedLines, setRevealedLines] = useState(0)
  const [showSurpriseButton, setShowSurpriseButton] = useState(false)
  const [surpriseOpen, setSurpriseOpen] = useState(false)

  const dialogRef = useRef<HTMLDivElement>(null)
  const surpriseRef = useRef<HTMLDivElement>(null)
  const lastFocusedRef = useRef<HTMLElement | null>(null)
  const hintTimer = useRef<number | null>(null)
  const wrongTimer = useRef<number | null>(null)
  const revealTimers = useRef<number[]>([])
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    setMounted(true)
  }, [])

  const clearTimers = useCallback(() => {
    if (hintTimer.current !== null) {
      window.clearTimeout(hintTimer.current)
      hintTimer.current = null
    }
    if (wrongTimer.current !== null) {
      window.clearTimeout(wrongTimer.current)
      wrongTimer.current = null
    }
    revealTimers.current.forEach((timer) => window.clearTimeout(timer))
    revealTimers.current = []
  }, [])

  useEffect(() => () => clearTimers(), [clearTimers])
  useEffect(() => {
    if (open) return
    clearTimers()
  }, [open, clearTimers])

  // Open/close lifecycle. Reads `solved` only when the overlay opens so that
  // marking the puzzle complete mid-session does not re-run this reset.
  useEffect(() => {
    if (!open) return
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    clearTimers()
    const wasSolved = solved
    setStage(wasSolved ? 'solved' : 'intro')
    setConnected(wasSolved ? [...CONSTELLATION_SEQUENCE] : [])
    setWrongId(null)
    setHintId(null)
    setFeedback('')
    setTone('neutral')
    setBurst(false)
    setRevealedLines(wasSolved ? copy.solvedLines.length : 0)
    setShowSurpriseButton(wasSolved)
    setSurpriseOpen(false)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', onKeyDown)
    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus({ preventScroll: true })
    }, 80)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
      clearTimers()
      lastFocusedRef.current?.focus?.({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, clearTimers])

  const startPuzzle = () => {
    clearTimers()
    audio.sparkle()
    setConnected([])
    setWrongId(null)
    setHintId(null)
    setFeedback('')
    setTone('neutral')
    setBurst(false)
    setRevealedLines(0)
    setShowSurpriseButton(false)
    setSurpriseOpen(false)
    setStage('playing')
  }

  const resetPuzzle = () => {
    clearTimers()
    audio.chime(523.25)
    setConnected([])
    setWrongId(null)
    setHintId(null)
    setFeedback('')
    setTone('neutral')
    setBurst(false)
    setRevealedLines(0)
    setShowSurpriseButton(false)
    setSurpriseOpen(false)
    setStage('playing')
  }

  const finishPuzzle = () => {
    clearTimers()
    setStage('solved')
    setConnected([...CONSTELLATION_SEQUENCE])
    setWrongId(null)
    setHintId(null)
    setFeedback('')
    setTone('neutral')
    setBurst(true)
    audio.celebrate()
    onSolved()

    revealTimers.current.push(window.setTimeout(() => setBurst(false), REVEAL_TIMINGS.burstEnd))

    if (reduced) {
      setRevealedLines(copy.solvedLines.length)
      setShowSurpriseButton(true)
      return
    }
    setRevealedLines(0)
    setShowSurpriseButton(false)
    revealTimers.current.push(
      window.setTimeout(() => setRevealedLines(1), REVEAL_TIMINGS.firstLine),
      window.setTimeout(() => setRevealedLines(2), REVEAL_TIMINGS.secondLine),
      window.setTimeout(() => setShowSurpriseButton(true), REVEAL_TIMINGS.surpriseButton),
    )
  }

  const handleStar = (id: string) => {
    if (stage !== 'playing') return
    // Already-connected stars stay lit and ignore repeat taps.
    if (connected.includes(id)) return

    const expected = CONSTELLATION_SEQUENCE[connected.length]
    if (id === expected) {
      const nextConnected = [...connected, id]
      setConnected(nextConnected)
      setWrongId(null)
      setHintId(null)
      if (hintTimer.current !== null) {
        window.clearTimeout(hintTimer.current)
        hintTimer.current = null
      }

      if (nextConnected.length === HEART_SEQUENCE_LENGTH) {
        finishPuzzle()
        return
      }

      setTone('neutral')
      setFeedback(`${nextConnected.length} of ${HEART_SEQUENCE_LENGTH} lights connected.`)
      audio.chime(523.25 + (nextConnected.length - 1) * 74)
      return
    }

    setWrongId(id)
    setTone('wrong')
    setFeedback(copy.wrongFeedback)
    audio.chime(246.94)
    if (wrongTimer.current !== null) window.clearTimeout(wrongTimer.current)
    wrongTimer.current = window.setTimeout(() => {
      setWrongId(null)
      wrongTimer.current = null
    }, 700)
  }

  const showHint = () => {
    if (stage !== 'playing') return
    const nextId = CONSTELLATION_SEQUENCE[connected.length]
    const star = nextId ? getConstellationStar(nextId) : undefined
    if (!nextId || !star) return

    setHintId(nextId)
    setWrongId(null)
    setTone('hint')
    setFeedback(
      copy.hintFeedback.replace('{position}', describeStarPosition(star)),
    )
    audio.chime(987.77)
    if (hintTimer.current !== null) window.clearTimeout(hintTimer.current)
    hintTimer.current = window.setTimeout(() => {
      setHintId(null)
      hintTimer.current = null
    }, 3200)
  }

  const toggleSurprise = () => {
    if (surpriseOpen) {
      setSurpriseOpen(false)
      return
    }
    audio.sparkle()
    setSurpriseOpen(true)
    revealTimers.current.push(
      window.setTimeout(() => {
        surpriseRef.current?.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'nearest',
        })
      }, 200),
    )
  }

  if (!mounted) return null

  const transition = reduced
    ? { duration: 0.2 }
    : { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="constellation-puzzle"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={copy.title}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.2 : 0.4 }}
          className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden overscroll-contain bg-midnight text-starlight outline-none"
        >
          <ConstellationBackdrop energized={burst} />
          <CursorTrail active={open && !reduced} />

          <div className="relative z-20 flex min-h-[100svh] flex-col">
            <header className="relative z-30 flex items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4">
              <button
                type="button"
                onClick={() => closeRef.current()}
                aria-label={copy.closeLabel}
                className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-starlight/15 bg-midnight/45 px-3 py-2 text-xs text-lavender/85 backdrop-blur-md transition-colors hover:border-blush/50 hover:text-starlight sm:px-4"
              >
                <ArrowLeft
                  className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">{copy.closeLabel}</span>
              </button>

              <p className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 text-[10px] font-medium uppercase tracking-[0.28em] text-lavender/60 sm:block">
                {copy.title}
              </p>

              <div className="flex min-w-11 items-center justify-end">
                {stage === 'playing' && (
                  <span className="rounded-full border border-starlight/15 bg-midnight/50 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold/90 backdrop-blur-md">
                    {connected.length}/{HEART_SEQUENCE_LENGTH}
                  </span>
                )}
              </div>
            </header>

            <main className="flex flex-1 flex-col">
              <AnimatePresence mode="wait" initial={false}>
                {stage === 'intro' && (
                  <motion.section
                    key="intro"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10, transition: { duration: 0.2, ease: 'easeIn' } }
                    }
                    transition={transition}
                    className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 pb-6 pt-0 text-center sm:px-8"
                  >
                    <OpeningCluster />
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.32em] text-gold/85">
                      {copy.intro.eyebrow}
                    </p>
                    <h2 className="mt-3 max-w-2xl text-balance font-serif text-[clamp(1.85rem,4.4vw,3.1rem)] font-medium leading-[1.08] text-starlight">
                      {copy.intro.message}
                    </h2>
                    <p className="mt-4 max-w-xl text-balance text-[15px] leading-relaxed text-lavender/85 sm:text-base">
                      {copy.intro.supporting}
                    </p>
                    <GlowButton className="mt-7" onClick={startPuzzle}>
                      {copy.intro.cta}
                    </GlowButton>
                  </motion.section>
                )}

                {stage === 'playing' && (
                  <motion.section
                    key="playing"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10, transition: { duration: 0.2, ease: 'easeIn' } }
                    }
                    transition={transition}
                    className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 pb-4 pt-0 text-center sm:px-8"
                  >
                    <h2 className="mt-0 max-w-2xl text-balance font-serif text-[clamp(1.6rem,3.2vw,2.5rem)] font-medium leading-tight text-starlight">
                      {copy.puzzleHeading}
                    </h2>
                    <p className="mt-1.5 max-w-xl text-balance font-serif text-[clamp(1rem,1.8vw,1.25rem)] font-light italic leading-snug text-blush/95">
                      {copy.guidance}
                    </p>

                    <PuzzleBoard
                      connected={connected}
                      wrongId={wrongId}
                      hintId={hintId}
                      solved={false}
                      burst={false}
                      onStar={handleStar}
                      className="mt-3 w-[min(78vw,46svh,380px)] sm:mt-4"
                    />

                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-0.5 flex min-h-7 w-full max-w-md items-center justify-center px-3"
                    >
                      <p
                        className={cn(
                          'text-xs leading-relaxed transition-colors duration-300',
                          tone === 'wrong'
                            ? 'text-destructive'
                            : tone === 'hint'
                              ? 'text-gold/90'
                              : 'text-lavender/75',
                        )}
                      >
                        {feedback || `${connected.length} of ${HEART_SEQUENCE_LENGTH} lights connected.`}
                      </p>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={showHint}
                        className={cn(
                          pillButton,
                          'border-gold/30 text-gold hover:border-gold/70 hover:shadow-[0_0_26px_-8px_rgba(255,213,154,0.75)]',
                        )}
                      >
                        <Lightbulb className="h-4 w-4" aria-hidden="true" />
                        {copy.hintLabel}
                      </button>
                      <button type="button" onClick={resetPuzzle} className={pillButton}>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.resetLabel}
                      </button>
                    </div>
                  </motion.section>
                )}

                {stage === 'solved' && (
                  <motion.section
                    key="solved"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10, transition: { duration: 0.2, ease: 'easeIn' } }
                    }
                    transition={transition}
                    className="mx-auto flex w-full max-w-6xl flex-1 items-start justify-center px-5 pb-12 pt-0 sm:px-8"
                  >
                    <div className="grid w-full items-start gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12">
                      <div className="flex flex-col items-center">
                        <PuzzleBoard
                          connected={connected}
                          wrongId={null}
                          hintId={null}
                          solved
                          burst={burst}
                          onStar={() => {}}
                          className="w-[min(64vw,34svh,300px)] lg:w-[min(34vw,58svh,400px)]"
                        />
                        <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.3em] text-gold/85 sm:mt-2">
                          {copy.solvedEyebrow}
                        </p>
                      </div>

                      <div className="mx-auto w-full max-w-xl text-center lg:pt-5 lg:text-left">
                        <motion.p
                          initial={false}
                          animate={{
                            opacity: revealedLines >= 1 ? 1 : 0,
                            y: revealedLines >= 1 ? 0 : 10,
                            filter: revealedLines >= 1 ? 'blur(0px)' : 'blur(6px)',
                          }}
                          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                          aria-hidden={revealedLines < 1}
                          className="text-balance font-serif text-[clamp(1.7rem,3.2vw,2.5rem)] font-medium leading-[1.18] text-starlight"
                        >
                          {copy.solvedLines[0]}
                        </motion.p>
                        <motion.p
                          initial={false}
                          animate={{
                            opacity: revealedLines >= 2 ? 1 : 0,
                            y: revealedLines >= 2 ? 0 : 12,
                            filter: revealedLines >= 2 ? 'blur(0px)' : 'blur(6px)',
                          }}
                          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                          aria-hidden={revealedLines < 2}
                          className="mt-4 text-balance font-serif text-[clamp(1.12rem,2vw,1.4rem)] font-light italic leading-relaxed text-lavender/90"
                        >
                          {copy.solvedLines[1]}
                        </motion.p>

                        <AnimatePresence initial={false}>
                          {showSurpriseButton && (
                            <motion.div
                              key="surprise-actions"
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                              className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
                            >
                              <GlowButton
                                variant="warm"
                                onClick={toggleSurprise}
                                aria-expanded={surpriseOpen}
                                aria-controls="constellation-surprise"
                              >
                                {surpriseOpen ? copy.surprise.hideLabel : copy.surprise.button}
                              </GlowButton>
                              <button type="button" onClick={resetPuzzle} className={pillButton}>
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                {copy.resetLabel}
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <AnimatePresence initial={false}>
                          {surpriseOpen && (
                            <motion.div
                              key="surprise"
                              id="constellation-surprise"
                              ref={surpriseRef}
                              initial={{ opacity: 0, height: 0, y: 12 }}
                              animate={{ opacity: 1, height: 'auto', y: 0 }}
                              exit={{ opacity: 0, height: 0, y: 8 }}
                              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <article className="mt-5 overflow-hidden rounded-[1.6rem] border border-starlight/15 bg-midnight/55 p-3 text-left shadow-[0_0_70px_-20px_rgba(244,168,207,0.6)] backdrop-blur-md">
                                <div className="overflow-hidden rounded-[1.15rem] border border-starlight/10">
                                  <Image
                                    src={copy.surprise.image}
                                    alt={copy.surprise.imageAlt}
                                    width={1024}
                                    height={1024}
                                    sizes="(min-width: 1024px) 440px, 88vw"
                                    className="aspect-[5/4] w-full object-cover object-[50%_28%]"
                                  />
                                </div>
                                <div className="px-2 pb-2 pt-4 sm:px-3">
                                  <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-gold/85">
                                    {copy.surprise.eyebrow}
                                  </p>
                                  <h3 className="mt-1.5 font-serif text-2xl font-medium leading-tight text-starlight sm:text-[1.75rem]">
                                    {copy.surprise.title}
                                  </h3>
                                  <p className="mt-2 font-hand text-[1.5rem] leading-[1.4] text-starlight/95 sm:text-[1.65rem]">
                                    {copy.surprise.message}
                                  </p>
                                  {copy.surprise.caption && (
                                    <p className="mt-3 text-xs leading-relaxed text-lavender/65">
                                      {copy.surprise.caption}
                                    </p>
                                  )}
                                  <p className="mt-2 text-right font-hand text-2xl text-gold">
                                    {copy.surprise.signature}
                                  </p>
                                </div>
                              </article>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </main>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
