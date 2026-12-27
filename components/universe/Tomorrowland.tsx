'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, Plus, Sparkles, Star, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { audio } from '@/lib/ambient-audio'
import { withAlpha } from '@/lib/colors'
import { planets, tomorrowland, ui, type Dream } from '@/lib/universe-content'
import { cn } from '@/lib/utils'
import GlowButton from './GlowButton'
import Overlay from './Overlay'
import PlanetScene, { type SceneTheme } from './PlanetScene'

const theme: SceneTheme = {
  top: '#30163c',
  mid: '#4b2148',
  bottom: '#7c3d43',
  aura: '#FFD59A',
  accent: '#F4A8CF',
  planet: {
    src: '/images/planet-tomorrow.png',
    aura: '#FFD59A',
    className:
      'absolute left-[26%] top-[6%] w-[min(86vw,360px)] opacity-55 md:left-[6%] md:top-[10%] md:w-[min(38vw,470px)] md:opacity-75',
  },
}

type MiniPalette = { light: string; mid: string; dark: string; rim: string }

const MINI_PALETTES: MiniPalette[] = [
  { light: '#FFF5FF', mid: '#FFD59A', dark: '#DE8A9E', rim: '#FFD59A' },
  { light: '#FFF0E0', mid: '#F4A8CF', dark: '#A45E96', rim: '#FFD59A' },
  { light: '#FFF6E8', mid: '#FFC27D', dark: '#C2657A', rim: '#F4A8CF' },
  { light: '#FFEDE4', mid: '#E9A7C4', dark: '#7E4C8E', rim: '#FFD59A' },
  { light: '#FFF5FF', mid: '#D9B8FF', dark: '#9A5EA8', rim: '#F4A8CF' },
  { light: '#FFF2D9', mid: '#FFD59A', dark: '#B56B6B', rim: '#FFF5FF' },
]

const SIZE_CLASSES = ['w-28 md:w-36', 'w-24 md:w-28', 'w-20 md:w-24']

function DreamOrb({
  palette,
  index,
  sizeClass,
  float = true,
}: {
  palette: MiniPalette
  index: number
  sizeClass: string
  float?: boolean
}) {
  return (
    <span className={cn('relative block aspect-square', sizeClass, float && 'animate-float')}>
      <span
        aria-hidden="true"
        className="absolute -inset-[30%] rounded-full opacity-70 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle, ${withAlpha(palette.rim, 0.8)} 0%, transparent 68%)` }}
      />
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-[30%] w-[152%] -translate-x-1/2 -translate-y-1/2 -rotate-[20deg] rounded-[50%] border"
        style={{
          borderColor: withAlpha(palette.rim, 0.65),
          boxShadow: `0 0 14px ${withAlpha(palette.rim, 0.5)}`,
        }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-[8%] rounded-full transition-transform duration-500 group-hover:scale-105"
        style={{
          background: `radial-gradient(circle at 33% 28%, ${palette.light} 0%, ${palette.mid} 34%, ${palette.dark} 74%, #2a1436 100%)`,
          boxShadow: `inset -12px -14px 26px rgba(20,8,40,0.55), inset 6px 8px 18px rgba(255,245,255,0.18), 0 0 34px -8px ${withAlpha(palette.rim, 0.9)}`,
        }}
      />
      <span
        aria-hidden="true"
        className="absolute left-[25%] top-[19%] h-[13%] w-[20%] rounded-full bg-starlight/45 blur-[6px]"
      />
      <span
        aria-hidden="true"
        className="animate-orbit absolute inset-[-14%]"
        style={{ ['--orbit-duration' as string]: `${16 + index * 3}s` }}
      >
        <span
          className="absolute left-1/2 top-0 block h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: palette.light,
            boxShadow: `0 0 8px 2px ${withAlpha(palette.rim, 0.8)}`,
          }}
        />
      </span>
    </span>
  )
}

function AddDreamModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean
  onClose: () => void
  onSave: (title: string, description: string) => void
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (open) {
      setTitle('')
      setDescription('')
      setError(false)
    }
  }, [open])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError(true)
      return
    }
    const cleanDescription =
      description.trim() || 'Something we will make happen, one day soon.'
    onSave(cleanTitle.slice(0, 80), cleanDescription.slice(0, 280))
  }

  return (
    <Overlay open={open} onClose={onClose} label={tomorrowland.addLabel} aura="#FFD59A" className="max-w-md">
      <form onSubmit={submit} noValidate className="text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold/85">
          Tomorrowland
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium text-starlight">Add another dream</h2>

        <div className="mt-7 space-y-5 text-left">
          <div>
            <label
              htmlFor="dream-title"
              className="text-[10px] font-medium uppercase tracking-[0.24em] text-lavender/75"
            >
              The dream
            </label>
            <input
              id="dream-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (error) setError(false)
              }}
              maxLength={80}
              placeholder={tomorrowland.dreamPlaceholderTitle}
              autoFocus
              aria-invalid={error}
              aria-describedby={error ? 'dream-title-error' : undefined}
              className="mt-2 w-full rounded-2xl border border-starlight/20 bg-midnight/55 px-4 py-3 text-base text-starlight placeholder:text-lavender/35 focus:border-gold/70 focus:outline-none"
            />
            {error && (
              <p id="dream-title-error" role="alert" className="mt-2 text-xs text-blush">
                Give your dream a name first.
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="dream-description"
              className="text-[10px] font-medium uppercase tracking-[0.24em] text-lavender/75"
            >
              A little detail <span className="normal-case tracking-normal text-lavender/45">(optional)</span>
            </label>
            <textarea
              id="dream-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              maxLength={280}
              placeholder={tomorrowland.dreamPlaceholderDescription}
              className="mt-2 w-full resize-none rounded-2xl border border-starlight/20 bg-midnight/55 px-4 py-3 text-base leading-relaxed text-starlight placeholder:text-lavender/35 focus:border-gold/70 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
          <GlowButton variant="ghost" size="md" type="button" onClick={onClose}>
            {ui.cancel}
          </GlowButton>
          <GlowButton variant="warm" size="md" type="submit">
            {ui.saveDream}
          </GlowButton>
        </div>
      </form>
    </Overlay>
  )
}

export default function Tomorrowland({
  onBack,
  customDreams,
  completedDreamIds,
  onAddDream,
  onRemoveDream,
  onToggleDreamDone,
}: {
  onBack: () => void
  customDreams: Dream[]
  completedDreamIds: string[]
  onAddDream: (dream: Dream) => void
  onRemoveDream: (id: string) => void
  onToggleDreamDone: (id: string) => void
}) {
  const [addOpen, setAddOpen] = useState(false)
  const [open, setOpen] = useState(false)
  const [burstKey, setBurstKey] = useState(0)
  const [active, setActive] = useState<{ dream: Dream; index: number; isCustom: boolean } | null>(
    null,
  )
  const reduced = useReducedMotion()

  const dreams: { dream: Dream; isCustom: boolean }[] = [
    ...tomorrowland.dreams.map((dream) => ({ dream, isCustom: false })),
    ...customDreams.map((dream) => ({ dream, isCustom: true })),
  ]

  const promisedCount = dreams.filter(({ dream }) => completedDreamIds.includes(dream.id)).length
  const activeDone = active ? completedDreamIds.includes(active.dream.id) : false

  const handleToggleDone = (id: string) => {
    const willBeDone = !completedDreamIds.includes(id)
    onToggleDreamDone(id)
    if (willBeDone) {
      setBurstKey((key) => key + 1)
      audio.celebrate()
    } else {
      audio.chime(440)
    }
  }

  const openDream = (dream: Dream, index: number, isCustom: boolean) => {
    setActive({ dream, index, isCustom })
    setOpen(true)
    audio.chime(523.25 + (index % 6) * 56)
  }

  const saveDream = (title: string, description: string) => {
    onAddDream({ id: `dream-${Date.now()}`, title, description })
    setAddOpen(false)
    audio.sparkle()
  }

  return (
    <PlanetScene theme={theme} mood="tomorrow" onBack={onBack}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <header className="max-w-3xl pt-4 md:pt-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-gold/85">
            Planet {planets.tomorrow.index} · {planets.tomorrow.name}
          </p>
          <h1 className="mt-4 text-balance font-serif text-[clamp(2.3rem,5.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.01em] text-starlight">
            {tomorrowland.title}
          </h1>
          <p className="mt-4 font-serif text-xl font-light italic leading-snug text-gold/90 sm:text-2xl">
            {tomorrowland.description}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-lavender/80 sm:text-base">
            {tomorrowland.subtitle}
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/45 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-gold/90 backdrop-blur-md">
            <Star className="h-3 w-3 fill-gold text-gold" aria-hidden="true" />
            {promisedCount} of {dreams.length} stars promised
          </p>
        </header>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-16 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
          {dreams.map(({ dream, isCustom }, index) => {
            const palette = MINI_PALETTES[index % MINI_PALETTES.length]
            const done = completedDreamIds.includes(dream.id)
            return (
              <button
                key={dream.id}
                type="button"
                onClick={() => openDream(dream, index, isCustom)}
                aria-label={`Open dream: ${dream.title}${done ? ' (promised)' : ''}`}
                className={cn(
                  'group relative flex w-full cursor-pointer flex-col items-center text-center',
                  index % 3 === 1 && 'md:translate-y-10',
                )}
                style={{
                  ['--float-duration' as string]: `${7 + (index % 4)}s`,
                  ['--float-delay' as string]: `${-index * 1.1}s`,
                }}
              >
                <span className="relative">
                  <DreamOrb
                    palette={palette}
                    index={index}
                    sizeClass={SIZE_CLASSES[index % SIZE_CLASSES.length]}
                  />
                  {done && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border border-gold/70 bg-midnight/85 text-gold shadow-[0_0_18px_rgba(255,213,154,0.9)] backdrop-blur-sm"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </span>
                <span className="mt-5 block text-[10px] font-medium uppercase tracking-[0.24em] text-lavender/55">
                  {done ? 'Promised ★' : isCustom ? 'Your dream' : `Dream ${String(index + 1).padStart(2, '0')}`}
                </span>
                <span className="mt-1.5 block max-w-[260px] text-balance font-serif text-[15px] font-medium leading-snug text-starlight transition-colors group-hover:text-white md:text-lg">
                  {dream.title}
                </span>
                <span
                  data-hover-reveal
                  className={cn(
                    'mt-2 inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-300',
                    done
                      ? 'text-gold/85'
                      : 'text-gold/0 group-hover:text-gold/90 group-focus-visible:text-gold/90',
                  )}
                >
                  {done ? 'View promise' : 'Open'} <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex justify-center pb-14 pt-14 md:pt-20">
          <GlowButton variant="warm" size="md" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {tomorrowland.addLabel}
          </GlowButton>
        </div>
      </div>

      {/* single dream reveal */}
      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        label={active ? `Dream: ${active.dream.title}` : 'A dream for us'}
        aura="#FFD59A"
        className="max-w-lg text-center"
      >
        {active && (
          <div className="relative flex flex-col items-center">
            <AnimatePresence>
              {burstKey > 0 && !reduced && (
                <motion.div
                  key={burstKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-20 z-20 -translate-x-1/2 -translate-y-1/2"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                >
                  {Array.from({ length: 12 }, (_, i) => {
                    const angle = (i / 12) * Math.PI * 2
                    const dist = 78 + (i % 3) * 26
                    return (
                      <motion.span
                        key={i}
                        className="absolute left-0 top-0"
                        style={{ color: i % 2 === 0 ? '#FFD59A' : '#F4A8CF' }}
                        initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                        animate={{
                          x: Math.cos(angle) * dist,
                          y: Math.sin(angle) * dist,
                          scale: [0.4, 1.15, 0.5],
                          opacity: [1, 1, 0],
                        }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Sparkles className="h-4 w-4" />
                      </motion.span>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.span
              className="group relative block"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <DreamOrb
                palette={MINI_PALETTES[active.index % MINI_PALETTES.length]}
                index={active.index}
                sizeClass="w-36 md:w-44"
              />
            </motion.span>
            <p className="mt-9 text-[11px] font-medium uppercase tracking-[0.3em] text-gold/85">
              {activeDone
                ? 'Promised in the stars ★'
                : active.isCustom
                  ? 'Your dream for us'
                  : `Dream ${String(active.index + 1).padStart(2, '0')}`}
            </p>
            <h2 className="mt-3 max-w-md text-balance font-serif text-2xl font-medium leading-snug text-starlight sm:text-3xl">
              {active.dream.title}
            </h2>
            {active.dream.description && (
              <p className="mt-5 max-w-md text-balance text-base leading-relaxed text-lavender/85">
                {active.dream.description}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <GlowButton
                variant={activeDone ? 'ghost' : 'warm'}
                size="md"
                onClick={() => handleToggleDone(active.dream.id)}
              >
                {activeDone ? (
                  <>
                    <Check className="h-4 w-4 text-gold" aria-hidden="true" />
                    Promised in the stars
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Let&apos;s do this!
                  </>
                )}
              </GlowButton>

              {active.isCustom && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveDream(active.dream.id)
                    setOpen(false)
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-starlight/15 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] text-lavender/70 transition-colors hover:border-blush/60 hover:text-blush"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>
          </div>
        )}
      </Overlay>

      <AddDreamModal open={addOpen} onClose={() => setAddOpen(false)} onSave={saveDream} />
    </PlanetScene>
  )
}
