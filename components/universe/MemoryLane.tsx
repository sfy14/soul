'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Heart, RotateCw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { memoryLane, planets, type Memory } from '@/lib/universe-content'
import { cn } from '@/lib/utils'
import Overlay from './Overlay'
import PlanetScene, { type SceneTheme } from './PlanetScene'

const theme: SceneTheme = {
  top: '#421b4c',
  mid: '#27143c',
  bottom: '#0a0a24',
  aura: '#F4A8CF',
  accent: '#FFD59A',
  planet: {
    src: '/images/planet-memory.png',
    aura: '#F4A8CF',
    className:
      'absolute left-[24%] top-[6%] w-[min(84vw,360px)] opacity-60 md:left-[5%] md:top-[8%] md:w-[min(40vw,500px)] md:opacity-80',
  },
}

const LAYOUT = [
  { pos: 'md:absolute md:left-[1%] md:top-[3%]', tilt: -6, delay: '0s' },
  { pos: 'md:absolute md:left-[26%] md:top-[36%]', tilt: 4.5, delay: '-1.8s' },
  { pos: 'md:absolute md:left-[51%] md:top-[1%]', tilt: 3, delay: '-3.6s' },
  { pos: 'md:absolute md:left-[75%] md:top-[35%]', tilt: -5, delay: '-0.8s' },
]

function MemoryPolaroid({
  memory,
  tilt,
  delay,
  onOpen,
  className,
}: {
  memory: Memory
  tilt: number
  delay: string
  onOpen: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open memory: ${memory.title}`}
      className={cn(
        'group relative mx-auto block w-[min(68vw,250px)] cursor-pointer text-left transition-transform duration-500 hover:z-20 hover:scale-[1.04] md:m-0 md:w-[clamp(170px,17vw,250px)]',
        className,
      )}
      style={{ ['--float-delay' as string]: delay }}
    >
      <div className="animate-float">
        <div
          className="relative rounded-[8px] bg-starlight p-2.5 pb-14 shadow-[0_26px_60px_-22px_rgba(0,0,0,0.9)] transition-transform duration-500 [transform:rotate(var(--tilt))] group-hover:[transform:rotate(0deg)] group-focus-visible:[transform:rotate(0deg)]"
          style={{ ['--tilt' as string]: `${tilt}deg` }}
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-midnight/10">
            <Image
              src={memory.image}
              alt={memory.title}
              fill
              sizes="(min-width: 768px) 250px, 68vw"
              className="object-cover object-[50%_25%] transition-transform duration-[1400ms] ease-out group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(150deg,rgba(255,255,255,0.3),transparent_44%)]"
            />
          </div>
          <span
            aria-hidden="true"
            className="absolute inset-x-2.5 bottom-3 block line-clamp-2 text-center font-hand text-[clamp(1.1rem,1.5vw,1.4rem)] leading-tight text-midnight"
          >
            {memory.title}
          </span>
          <span
            aria-hidden="true"
            className="absolute right-3 top-3 h-2 w-2 rounded-full bg-blush shadow-[0_0_10px_2px_rgba(244,168,207,0.9)]"
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 -z-10 rounded-[24px] bg-blush/40 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        />
      </div>
    </button>
  )
}

export default function MemoryLane({ onBack }: { onBack: () => void }) {
  const [open, setOpen] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [active, setActive] = useState<{ memory: Memory; index: number } | null>(null)
  const touchStartX = useRef<number | null>(null)
  const reduced = useReducedMotion()
  const total = memoryLane.memories.length

  const openMemory = (memory: Memory, index: number) => {
    setActive({ memory, index })
    setFlipped(false)
    setOpen(true)
    audio.chime(783.99)
  }

  const goToIndex = useCallback(
    (nextIndex: number) => {
      const wrapped = ((nextIndex % total) + total) % total
      setActive({ memory: memoryLane.memories[wrapped], index: wrapped })
      setFlipped(false)
      audio.chime(659.25 + wrapped * 55)
    },
    [total],
  )

  useEffect(() => {
    if (!open || !active) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') goToIndex(active.index + 1)
      else if (event.key === 'ArrowLeft') goToIndex(active.index - 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, active, goToIndex])

  return (
    <PlanetScene theme={theme} mood="memory" onBack={onBack}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <header className="max-w-3xl pt-4 md:pt-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-blush/85">
            Planet {planets.memory.index} · {planets.memory.name}
          </p>
          <h1 className="mt-4 text-balance font-serif text-[clamp(2.3rem,5.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.01em] text-starlight">
            {memoryLane.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-lavender/80 sm:text-base">
            {memoryLane.subtitle}
          </p>
        </header>

        <div className="relative mt-12 grid gap-14 md:mt-4 md:block md:h-[660px] md:gap-0">
          {memoryLane.memories.map((memory, index) => (
            <motion.div
              key={memory.id}
              drag={!reduced}
              dragElastic={0.18}
              dragMomentum={false}
              whileDrag={{ scale: 1.05, zIndex: 30, cursor: 'grabbing' }}
              className={LAYOUT[index].pos}
            >
              <MemoryPolaroid
                memory={memory}
                tilt={LAYOUT[index].tilt}
                delay={LAYOUT[index].delay}
                onOpen={() => openMemory(memory, index)}
              />
            </motion.div>
          ))}
        </div>

        <p className="pb-6 text-center text-[10px] uppercase tracking-[0.24em] text-lavender/45">
          {memoryLane.memories.length} little moments · tap to open or gently rearrange them
        </p>
      </div>

      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        label={active ? `Memory: ${active.memory.title}` : 'Memory'}
        aura="#F4A8CF"
        className="max-w-4xl"
      >
        {active && (
          <div
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(event) => {
              if (touchStartX.current === null) return
              const endX = event.changedTouches[0]?.clientX ?? touchStartX.current
              const delta = endX - touchStartX.current
              touchStartX.current = null
              if (Math.abs(delta) > 55) {
                goToIndex(delta < 0 ? active.index + 1 : active.index - 1)
              }
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={active.memory.id}
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="grid items-center gap-9 md:grid-cols-[1.02fr_1fr] md:gap-12"
              >
                <motion.div
                  className="polaroid-scene relative mx-auto w-[min(74vw,360px)] md:w-full"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, rotate: -4 }}
                  animate={{ opacity: 1, scale: 1, rotate: -2 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 -z-10 rounded-[32px] bg-blush/35 blur-3xl"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      audio.chime(flipped ? 659.25 : 880)
                      setFlipped((value) => !value)
                    }}
                    aria-label={flipped ? 'Flip polaroid to see the photo' : 'Flip polaroid to read the note on the back'}
                    className="block w-full cursor-pointer text-left"
                  >
                    <div className="polaroid-inner relative" data-flipped={flipped}>
                      {/* Front */}
                      <div className="polaroid-face bg-starlight p-3 pb-24 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)]">
                        <div className="relative aspect-[4/3] overflow-hidden bg-midnight/10">
                          <Image
                            src={active.memory.image}
                            alt={active.memory.title}
                            fill
                            sizes="(min-width: 768px) 380px, 74vw"
                            className="object-cover object-[50%_25%]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[linear-gradient(150deg,rgba(255,255,255,0.28),transparent_42%)]"
                          />
                        </div>
                        <p
                          aria-hidden="true"
                          className="absolute inset-x-5 bottom-5 text-center font-hand text-xl leading-tight text-midnight sm:text-2xl"
                        >
                          {active.memory.title}
                        </p>
                      </div>

                      {/* Back */}
                      <div className="polaroid-face polaroid-back absolute inset-0 flex flex-col items-center justify-between bg-[#FFF8F2] p-7 text-center shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)]">
                        <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-midnight/55">
                          {active.memory.date}
                        </p>
                        <div className="my-auto">
                          <Heart
                            className="mx-auto mb-4 h-5 w-5 fill-blush text-blush"
                            aria-hidden="true"
                          />
                          <p className="font-hand text-3xl leading-snug text-midnight sm:text-[2rem]">
                            {active.memory.note}
                          </p>
                          <p className="mt-4 text-xs leading-relaxed text-midnight/70">
                            {active.memory.description}
                          </p>
                        </div>
                        <p className="text-[10px] uppercase tracking-[0.24em] text-midnight/45">
                          #SOUL · Memory {active.index + 1}
                        </p>
                      </div>
                    </div>
                  </button>
                  <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-lavender/65">
                    <RotateCw className="h-3 w-3" aria-hidden="true" />
                    {flipped ? 'Tap polaroid to see photo' : 'Tap polaroid to flip it over'}
                  </p>
                </motion.div>

                <div className="text-center md:text-left">
                  <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-blush/85">
                    {active.memory.date}
                  </p>
                  <h2 className="mt-3 text-balance font-serif text-3xl font-medium leading-tight text-starlight sm:text-4xl lg:text-[2.9rem]">
                    {active.memory.title}
                  </h2>
                  <p className="mt-5 text-base leading-relaxed text-lavender/85">
                    {active.memory.description}
                  </p>
                  <p className="mt-6 font-hand text-2xl text-gold sm:text-3xl">{active.memory.note}</p>
                  <p className="mt-7 text-[10px] uppercase tracking-[0.24em] text-lavender/50">
                    Memory {active.index + 1} of {total}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Filmstrip slideshow controls */}
            <div className="mt-8 flex items-center justify-center gap-4 border-t border-starlight/10 pt-5">
              <button
                type="button"
                onClick={() => goToIndex(active.index - 1)}
                aria-label="Previous memory"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-starlight/18 bg-midnight/60 text-starlight transition-all hover:border-blush/60 hover:text-white hover:shadow-[0_0_20px_-6px_rgba(244,168,207,0.85)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2.5" role="tablist" aria-label="Choose a memory">
                {memoryLane.memories.map((memory, idx) => {
                  const isCurrent = idx === active.index
                  return (
                    <button
                      key={memory.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`View memory ${idx + 1}: ${memory.title}`}
                      onClick={() => goToIndex(idx)}
                      className={cn(
                        'h-2 rounded-full transition-all duration-300',
                        isCurrent
                          ? 'w-7 bg-blush shadow-[0_0_12px_rgba(244,168,207,0.9)]'
                          : 'w-2 bg-starlight/25 hover:bg-starlight/55',
                      )}
                    />
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => goToIndex(active.index + 1)}
                aria-label="Next memory"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-starlight/18 bg-midnight/60 text-starlight transition-all hover:border-blush/60 hover:text-white hover:shadow-[0_0_20px_-6px_rgba(244,168,207,0.85)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Overlay>
    </PlanetScene>
  )
}
