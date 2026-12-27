'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, Heart, Lock, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { useParallax } from '@/lib/use-parallax'
import {
  galaxy as galaxyCopy,
  planetOrder,
  planets,
  surprises,
  ui,
  type PlanetContent,
  type PlanetId,
  type SecretId,
} from '@/lib/universe-content'
import { cn } from '@/lib/utils'
import ConstellationPuzzle from './ConstellationPuzzle'
import CosmicCanvas from './CosmicCanvas'
import Planet from './Planet'
import {
  HiddenPlanetObject,
  NoteObject,
  PromiseRingObject,
  VoiceCapsuleObject,
} from './SecretObjects'
import ShootingStar from './ShootingStar'
import Constellation from './surprises/Constellation'
import {
  InvisiblePlanetModal,
  LetterModal,
  ProposalModal,
  SecretKeeperModal,
  VoiceModal,
  WishModal,
} from './surprises/SurpriseModals'

type OpenModal = 'wish' | 'letter' | 'voice' | 'invisible' | 'proposal' | 'keeper' | null

type GalaxyProps = {
  exploredIds: PlanetId[]
  heartUnlocked: boolean
  constellationSolved: boolean
  secretIds: SecretId[]
  allSecretsFound: boolean
  heartNoticeSeen: boolean
  secretKeeperSeen: boolean
  onSelectPlanet: (id: PlanetId) => void
  onOpenHeart: () => void
  onHome: () => void
  onConstellationSolved: () => void
  onSecret: (id: SecretId) => void
  onHeartNoticeSeen: () => void
  onSecretKeeperSeen: () => void
}

function PlanetItem({
  planet,
  explored,
  onSelect,
  className,
  delay = '0s',
}: {
  planet: PlanetContent
  explored: boolean
  onSelect: () => void
  className?: string
  delay?: string
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${explored ? 'Revisit' : 'Explore'} ${planet.name}: ${planet.description}`}
      className={cn(
        'group absolute z-10 cursor-pointer text-center transition-transform duration-500 hover:z-30 focus-visible:z-30',
        className,
      )}
      style={{ ['--float-delay' as string]: delay }}
    >
      <Planet
        src={planet.image}
        alt=""
        aura={planet.aura}
        accent={planet.accent}
        interactive
        orbitRing={false}
        className="w-full"
      />
      <span className="pointer-events-none mx-auto mt-1 block w-max max-w-[250px]">
        <span className="block font-serif text-[clamp(1.05rem,1.5vw,1.5rem)] font-medium leading-tight text-starlight transition-all duration-300 group-hover:text-white group-hover:[text-shadow:0_0_24px_rgba(244,168,207,0.9)]">
          {planet.name}
        </span>
        <span
          data-planet-description
          className="mt-1 block text-[13px] leading-snug text-lavender/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {planet.description}
        </span>
        <span
          className={cn(
            'mt-1 inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.22em] transition-colors',
            explored ? 'text-gold/90' : 'text-lavender/55 group-hover:text-starlight',
          )}
        >
          {explored ? (
            <>
              <Check className="h-3 w-3" aria-hidden="true" />
              {ui.explored}
            </>
          ) : (
            <>
              Planet {planet.index}
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </>
          )}
        </span>
      </span>
    </button>
  )
}

function MobilePlanetItem({
  planet,
  explored,
  onSelect,
  reversed,
  delay = '0s',
}: {
  planet: PlanetContent
  explored: boolean
  onSelect: () => void
  reversed: boolean
  delay?: string
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${explored ? 'Revisit' : 'Explore'} ${planet.name}: ${planet.description}`}
      className={cn('group flex w-full items-center gap-4 text-left', reversed && 'flex-row-reverse text-right')}
      style={{ ['--float-delay' as string]: delay }}
    >
      <span className="block w-[38vw] max-w-[160px] shrink-0">
        <Planet
          src={planet.image}
          alt=""
          aura={planet.aura}
          accent={planet.accent}
          interactive
          className="w-full"
        />
      </span>
      <span className="block min-w-0 flex-1">
        <span className="block text-[10px] font-medium uppercase tracking-[0.26em] text-lavender/60">
          Planet {planet.index}
        </span>
        <span className="mt-1.5 block font-serif text-2xl font-medium leading-tight text-starlight">
          {planet.name}
        </span>
        <span className="mt-1.5 block text-sm leading-relaxed text-lavender/80">{planet.description}</span>
        <span
          className={cn(
            'mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em]',
            explored ? 'text-gold/90' : 'text-blush/85',
          )}
        >
          {explored ? (
            <>
              <Check className="h-3 w-3" aria-hidden="true" />
              {ui.explored}
            </>
          ) : (
            <>
              {ui.explore}
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </>
          )}
        </span>
      </span>
    </button>
  )
}

function HeartButton({
  unlocked,
  shakeKey,
  onOpen,
  className,
}: {
  unlocked: boolean
  shakeKey: number
  onOpen: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={
        unlocked
          ? 'Enter the Heart of Our Universe'
          : 'The Heart of Our Universe is still sleeping. Explore all four planets to wake it.'
      }
      className={cn('group flex flex-col items-center text-center', className)}
    >
      <div
        key={shakeKey}
        className={cn('relative w-full', shakeKey > 0 && 'animate-shake')}
        style={{ ['--float-delay' as string]: '-2s' }}
      >
        {unlocked && (
          <>
            <div
              aria-hidden="true"
              className="animate-pulse-glow pointer-events-none absolute -inset-[30%] rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(244,168,207,0.7) 0%, rgba(196,166,255,0.3) 45%, transparent 72%)',
                ['--glow-duration' as string]: '3.4s',
              }}
            />
            <div
              aria-hidden="true"
              className="animate-spin-slow pointer-events-none absolute -inset-[12%]"
            >
              <div className="h-full w-full rounded-full border border-dashed border-blush/30" />
            </div>
          </>
        )}
        <Planet
          src="/images/planet-heart.png"
          alt=""
          aura={unlocked ? '#F4A8CF' : '#8B68CF'}
          accent={unlocked ? '#FFD59A' : '#C4A6FF'}
          interactive
          dimmed={!unlocked}
          orbitRing={unlocked}
          glow={unlocked ? 1.45 : 0.85}
          className="relative w-full"
        />
        {!unlocked && (
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-starlight/25 bg-midnight/60 text-lavender backdrop-blur-sm transition-colors duration-500 group-hover:text-starlight">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </div>

      <span className="pointer-events-none relative -mt-1 block max-w-[290px]">
        <span
          className={cn(
            'block font-serif text-[clamp(1.12rem,1.6vw,1.6rem)] font-medium leading-tight transition-all duration-500',
            unlocked
              ? 'text-starlight group-hover:text-white group-hover:[text-shadow:0_0_24px_rgba(244,168,207,0.95)]'
              : 'text-lavender/80',
          )}
        >
          {galaxyCopy.heartName}
        </span>
        <span className="mt-1 block text-[13px] leading-snug text-lavender/75">
          {galaxyCopy.heartDescription}
        </span>
        <span
          className={cn(
            'mt-2 block text-[10px] font-medium uppercase tracking-[0.2em]',
            unlocked ? 'text-gold' : 'text-lavender/55',
          )}
        >
          {unlocked ? 'Awake — tap to open' : galaxyCopy.heartLockedHint}
        </span>
      </span>
    </button>
  )
}

export default function Galaxy({
  exploredIds,
  heartUnlocked,
  constellationSolved,
  secretIds,
  allSecretsFound,
  heartNoticeSeen,
  secretKeeperSeen,
  onSelectPlanet,
  onOpenHeart,
  onHome,
  onConstellationSolved,
  onSecret,
  onHeartNoticeSeen,
  onSecretKeeperSeen,
}: GalaxyProps) {
  const [modal, setModal] = useState<OpenModal>(null)
  const [constellationOpen, setConstellationOpen] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const [notice, setNotice] = useState(false)
  const [bloomKey, setBloomKey] = useState(0)
  const [skyTint, setSkyTint] = useState<'dawn' | 'dusk' | 'night'>('night')
  const reduced = useReducedMotion()
  const parallax = useParallax(!!reduced)

  // Gently shift ambient sky tint with the real local hour.
  useEffect(() => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) setSkyTint('dawn')
    else if (hour >= 17 && hour < 21) setSkyTint('dusk')
    else setSkyTint('night')
  }, [])

  const warmth = useMemo(() => Math.min(1, exploredIds.length / 4), [exploredIds.length])

  useEffect(() => {
    if (!heartUnlocked || heartNoticeSeen) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      if (cancelled) return
      setNotice(true)
      setBloomKey((key) => key + 1)
      audio.celebrate()
      onHeartNoticeSeen()
    }, 900)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [heartUnlocked, heartNoticeSeen, onHeartNoticeSeen])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(false), 6500)
    return () => window.clearTimeout(timer)
  }, [notice])

  // Gently reveal the Secret Keeper bonus note the moment all 6 secrets are found
  useEffect(() => {
    if (!allSecretsFound || secretKeeperSeen || modal !== null || constellationOpen) return
    const timer = window.setTimeout(() => {
      audio.celebrate()
      setModal('keeper')
      onSecretKeeperSeen()
    }, 650)
    return () => window.clearTimeout(timer)
  }, [allSecretsFound, secretKeeperSeen, modal, constellationOpen, onSecretKeeperSeen])

  const handlePlanet = (id: PlanetId) => {
    audio.sparkle()
    onSelectPlanet(id)
  }

  const handleHeart = () => {
    if (!heartUnlocked) {
      setShakeKey((key) => key + 1)
      audio.chime(329.63)
      return
    }
    audio.sparkle()
    onOpenHeart()
  }

  const openConstellation = useCallback(() => {
    audio.sparkle()
    setConstellationOpen(true)
  }, [])

  const closeConstellation = useCallback(() => {
    setConstellationOpen(false)
  }, [])

  const openSecret = (id: SecretId, target: Exclude<OpenModal, null>) => {
    if (!secretIds.includes(id)) {
      onSecret(id)
      audio.sparkle()
    } else {
      audio.chime()
    }
    setModal(target)
  }

  const constellationCaption = (
    <div className="min-h-[3.4rem] w-[290px] max-w-[80vw] text-center">
      {constellationSolved ? (
        <motion.p
          initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif text-base italic leading-snug text-starlight sm:text-lg"
        >
          “{surprises.constellation.message}”
        </motion.p>
      ) : (
        <p className="pt-1 text-[10px] uppercase tracking-[0.24em] text-lavender/55">
          {surprises.constellation.hintShort}
        </p>
      )}
    </div>
  )

  return (
    <section
      aria-label="Our galaxy"
      className="relative min-h-[100svh] w-full md:h-[100svh] md:min-h-[620px] md:overflow-hidden"
    >
      <h1 className="sr-only">Our Little Universe — choose a world to explore</h1>

      {/* ---------- pinned cosmic backdrop ---------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden transition-[background] duration-[1400ms]"
        style={{
          background:
            skyTint === 'dawn'
              ? 'radial-gradient(120% 92% at 50% 48%, #2e1f54 0%, #1d1a46 34%, #101230 62%, #080b20 100%)'
              : skyTint === 'dusk'
                ? 'radial-gradient(120% 92% at 50% 48%, #341c50 0%, #1d1642 34%, #0d102c 62%, #080b20 100%)'
                : 'radial-gradient(120% 92% at 50% 48%, #1f1849 0%, #131a3c 34%, #0b0f28 62%, #080b20 100%)',
        }}
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -10}px, 0)`,
          }}
        >
          <div
            className="animate-drift absolute -left-[14%] top-[6%] h-[62vh] w-[62vh] rounded-full opacity-55 mix-blend-screen blur-[90px]"
            style={{
              background: 'radial-gradient(circle, rgba(139,104,207,0.8) 0%, rgba(51,36,93,0.28) 48%, transparent 70%)',
              ['--drift-duration' as string]: '30s',
            }}
          />
          <div
            className="animate-drift absolute -right-[12%] bottom-[2%] h-[58vh] w-[58vh] rounded-full mix-blend-screen blur-[95px] transition-opacity duration-[1200ms]"
            style={{
              opacity: 0.35 + warmth * 0.35,
              background: 'radial-gradient(circle, rgba(244,168,207,0.78) 0%, rgba(255,213,154,0.24) 48%, transparent 72%)',
              ['--drift-duration' as string]: '36s',
              ['--drift-delay' as string]: '-10s',
            }}
          />
          <div
            className="animate-drift absolute left-[34%] top-[20%] h-[46vh] w-[46vh] rounded-full mix-blend-screen blur-[100px] transition-opacity duration-[1200ms]"
            style={{
              opacity: 0.24 + warmth * 0.22,
              background:
                warmth > 0.5
                  ? 'radial-gradient(circle, rgba(255,213,154,0.6) 0%, rgba(244,168,207,0.2) 50%, transparent 68%)'
                  : 'radial-gradient(circle, rgba(125,173,255,0.75) 0%, transparent 68%)',
              ['--drift-duration' as string]: '24s',
              ['--drift-delay' as string]: '-5s',
            }}
          />
        </div>

        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate3d(${parallax.x * -7}px, ${parallax.y * -5}px, 0)`,
          }}
        >
          <CosmicCanvas
            variant="galaxy"
            energy={heartUnlocked ? 1.75 : 1 + warmth * 0.25}
            galaxyCenterX={0.5}
            galaxyCenterY={0.5}
            galaxyScale={0.54}
            galaxyOpacity={heartUnlocked ? 1 : 0.92}
          />
        </div>

        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(58% 52% at 50% 50%, transparent 26%, rgba(8,11,32,0.5) 100%)',
          }}
        />
      </div>

      {/* ---------- heart wake-up bloom ---------- */}
      <AnimatePresence>
        {bloomKey > 0 && !reduced && (
          <motion.div
            key={bloomKey}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.95, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, times: [0, 0.25, 1], ease: 'easeOut' }}
          >
            <motion.div
              className="h-44 w-44 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,245,255,0.95) 0%, rgba(255,213,154,0.7) 32%, rgba(244,168,207,0.35) 58%, transparent 74%)',
              }}
              initial={{ scale: 0.4 }}
              animate={{ scale: 8.5 }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ShootingStar interactive onCatch={() => openSecret('wish', 'wish')} />

      {/* ---------- foreground ---------- */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1500px] flex-col px-5 pb-28 pt-5 sm:px-8 sm:pt-6 md:h-[100svh] md:pb-0">
        <header className="relative z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={onHome}
            aria-label="Back to the opening of Our Little Universe"
            className="group inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 text-left"
          >
            <Sparkles
              className="h-4 w-4 text-gold transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
              aria-hidden="true"
            />
            <span className="font-serif text-lg tracking-wide text-starlight transition-colors group-hover:text-white">
              {galaxyCopy.title}
            </span>
          </button>
        </header>

        {/* ---------- desktop: spatial galaxy map ---------- */}
        <div
          className="relative hidden flex-1 will-change-transform md:block"
          style={{
            transform: `translate3d(${parallax.x * 10}px, ${parallax.y * 7}px, 0)`,
          }}
        >
          <div className="absolute left-1/2 top-[3%] z-10 flex w-[128px] -translate-x-1/2 flex-col items-center lg:w-[148px]">
            <Constellation solved={constellationSolved} onOpen={openConstellation} className="w-full" />
            {constellationCaption}
          </div>

          <PlanetItem
            planet={planets.memory}
            explored={exploredIds.includes('memory')}
            onSelect={() => handlePlanet('memory')}
            className="left-[4%] top-[14%] w-[clamp(120px,14.5vw,215px)]"
            delay="0s"
          />
          <PlanetItem
            planet={planets.little}
            explored={exploredIds.includes('little')}
            onSelect={() => handlePlanet('little')}
            className="right-[5%] top-[10%] w-[clamp(112px,13.5vw,200px)]"
            delay="-2.4s"
          />
          <PlanetItem
            planet={planets.firsts}
            explored={exploredIds.includes('firsts')}
            onSelect={() => handlePlanet('firsts')}
            className="bottom-[11%] left-[7%] w-[clamp(120px,14.5vw,215px)]"
            delay="-4.2s"
          />
          <PlanetItem
            planet={planets.tomorrow}
            explored={exploredIds.includes('tomorrow')}
            onSelect={() => handlePlanet('tomorrow')}
            className="bottom-[12%] right-[6%] w-[clamp(112px,13.5vw,200px)]"
            delay="-1.2s"
          />

          <HeartButton
            unlocked={heartUnlocked}
            shakeKey={shakeKey}
            onOpen={handleHeart}
            className="absolute left-1/2 top-[55%] z-10 w-[clamp(180px,21vw,320px)] -translate-x-1/2 -translate-y-1/2"
          />

          <NoteObject
            found={secretIds.includes('letter')}
            onOpen={() => openSecret('letter', 'letter')}
            className="absolute left-[31%] top-[73%] z-10"
          />
          <VoiceCapsuleObject
            found={secretIds.includes('voice')}
            onOpen={() => openSecret('voice', 'voice')}
            className="absolute right-[29%] top-[71%] z-10"
          />
          <HiddenPlanetObject
            found={secretIds.includes('invisible')}
            onOpen={() => openSecret('invisible', 'invisible')}
            className="absolute right-[26%] top-[28%] z-10"
          />
          <PromiseRingObject
            found={secretIds.includes('proposal')}
            onOpen={() => openSecret('proposal', 'proposal')}
            className="absolute left-[29%] top-[26%] z-10"
          />
        </div>

        {/* ---------- mobile: a slower, touchable journey ---------- */}
        <div className="relative z-10 mt-6 flex flex-col md:hidden">
          <div className="text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-lavender/75">
              A galaxy for two
            </p>
            <p className="text-aurora mt-3 font-serif text-[clamp(2.5rem,12vw,3.4rem)] font-medium leading-[1.02]">
              {galaxyCopy.title}
            </p>
            <p className="mt-3 text-sm text-lavender/80">{galaxyCopy.hint}</p>
          </div>

          <HeartButton
            unlocked={heartUnlocked}
            shakeKey={shakeKey}
            onOpen={handleHeart}
            className="mx-auto mt-10 w-[min(58vw,220px)]"
          />

          <div className="mt-14 flex flex-col gap-14">
            {planetOrder.map((id, index) => (
              <MobilePlanetItem
                key={id}
                planet={planets[id]}
                explored={exploredIds.includes(id)}
                onSelect={() => handlePlanet(id)}
                reversed={index % 2 === 1}
                delay={`${-index * 1.7}s`}
              />
            ))}
          </div>

          <div className="relative mt-16 h-[360px] w-full">
            <p className="absolute bottom-0 left-0 right-0 text-center text-[10px] uppercase tracking-[0.22em] text-lavender/50">
              {galaxyCopy.secretsHint}
            </p>

            <div className="absolute left-[2%] top-[1%] flex w-[168px] flex-col items-center">
              <Constellation solved={constellationSolved} onOpen={openConstellation} className="w-full" />
              {constellationCaption}
            </div>

            <NoteObject
              found={secretIds.includes('letter')}
              onOpen={() => openSecret('letter', 'letter')}
              className="absolute left-[68%] top-[13%]"
            />
            <VoiceCapsuleObject
              found={secretIds.includes('voice')}
              onOpen={() => openSecret('voice', 'voice')}
              className="absolute left-[60%] top-[50%]"
            />
            <HiddenPlanetObject
              found={secretIds.includes('invisible')}
              onOpen={() => openSecret('invisible', 'invisible')}
              className="absolute left-[14%] top-[74%]"
            />
            <PromiseRingObject
              found={secretIds.includes('proposal')}
              onOpen={() => openSecret('proposal', 'proposal')}
              className="absolute left-[42%] top-[74%]"
            />
          </div>
        </div>
      </div>

      {/* ---------- awakened heart notice ---------- */}
      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none fixed left-1/2 top-20 z-30 -translate-x-1/2 px-4"
          >
            <div className="flex items-center gap-2.5 rounded-full border border-blush/40 bg-midnight/75 px-5 py-2.5 text-sm text-starlight shadow-[0_0_44px_-8px_rgba(244,168,207,0.95)] backdrop-blur-md">
              <Heart className="h-4 w-4 fill-blush text-blush" aria-hidden="true" />
              {galaxyCopy.heartUnlockedNotice}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- exploration progress ---------- */}
      <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2">
        <div
          className={cn(
            'pointer-events-none flex items-center gap-3 rounded-full border bg-midnight/65 px-4 py-2 backdrop-blur-md transition-all duration-700',
            allSecretsFound
              ? 'pointer-events-auto border-gold/55 shadow-[0_0_26px_-6px_rgba(255,213,154,0.9)]'
              : 'border-starlight/12',
          )}
        >
          <div className="flex items-center gap-2" aria-hidden="true">
            {planetOrder.map((id) => {
              const done = exploredIds.includes(id)
              return (
                <span
                  key={id}
                  className={cn(
                    'block h-1.5 w-1.5 rounded-full transition-all duration-700',
                    done
                      ? 'scale-125 bg-gold shadow-[0_0_10px_2px_rgba(255,213,154,0.85)]'
                      : 'bg-starlight/25',
                  )}
                />
              )
            })}
            <span className="mx-0.5 h-3 w-px bg-starlight/15" />
            <Heart
              className={cn(
                'h-3 w-3 transition-all duration-700',
                heartUnlocked
                  ? 'fill-blush text-blush drop-shadow-[0_0_6px_rgba(244,168,207,0.95)]'
                  : 'text-starlight/30',
              )}
            />
          </div>
          {allSecretsFound ? (
            <button
              type="button"
              onClick={() => {
                audio.sparkle()
                setModal('keeper')
              }}
              className="flex cursor-pointer items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold transition-opacity hover:opacity-85"
            >
              {exploredIds.length}/4
              <span className="text-starlight/25">·</span>
              <Sparkles className="h-2.5 w-2.5 text-gold" aria-hidden="true" />
              {secretIds.length}/6 ★
            </button>
          ) : (
            <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-lavender/75">
              {exploredIds.length}/4
              <span className="text-starlight/25">·</span>
              <Sparkles className="h-2.5 w-2.5 text-gold" aria-hidden="true" />
              {secretIds.length}/6
            </span>
          )}
          <span className="sr-only">
            Exploration progress: {exploredIds.length} of 4 worlds explored, {secretIds.length} of 6
            secrets found.
          </span>
        </div>
      </div>

      <ConstellationPuzzle
        open={constellationOpen}
        solved={constellationSolved}
        onSolved={onConstellationSolved}
        onClose={closeConstellation}
      />

      <WishModal open={modal === 'wish'} onClose={() => setModal(null)} />
      <LetterModal open={modal === 'letter'} onClose={() => setModal(null)} />
      <VoiceModal open={modal === 'voice'} onClose={() => setModal(null)} />
      <InvisiblePlanetModal open={modal === 'invisible'} onClose={() => setModal(null)} />
      <ProposalModal open={modal === 'proposal'} onClose={() => setModal(null)} />
      <SecretKeeperModal open={modal === 'keeper'} onClose={() => setModal(null)} />
    </section>
  )
}
