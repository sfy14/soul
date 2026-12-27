'use client'

import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { useUniverseProgress } from '@/lib/use-universe-progress'
import { personal, type PlanetId } from '@/lib/universe-content'
import AudioControls from '@/components/universe/AudioControls'
import { FilmAtmosphere, HeartShower } from '@/components/universe/CosmicEffects'
import Galaxy from '@/components/universe/Galaxy'
import HeartFinale from '@/components/universe/HeartFinale'
import Hello2027 from '@/components/universe/Hello2027'
import Intro from '@/components/universe/Intro'
import LittleThings from '@/components/universe/LittleThings'
import MemoryLane from '@/components/universe/MemoryLane'
import OurFirsts from '@/components/universe/OurFirsts'
import Tomorrowland from '@/components/universe/Tomorrowland'

type Phase =
  | { name: 'intro' }
  | { name: 'galaxy' }
  | { name: 'planet'; id: PlanetId }
  | { name: 'heart' }
  | { name: 'finale' }

type Direction = 'in' | 'out'

/** A burst of streaking starlight that sells the "flying through the galaxy" transitions. */
function Warp({ id }: { id: number }) {
  return (
    <motion.div
      key={id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden mix-blend-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.95, 0] }}
      transition={{ duration: 1.1, times: [0, 0.4, 1], ease: 'easeIn' }}
    >
      <motion.div
        className="absolute inset-[-35%]"
        style={{
          background:
            'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0) 0deg 3.1deg, rgba(196,166,255,0.6) 3.1deg 3.35deg, rgba(255,255,255,0) 3.5deg 5.6deg, rgba(244,168,207,0.45) 5.6deg 5.8deg, rgba(255,255,255,0) 5.9deg 8deg)',
          maskImage: 'radial-gradient(circle at 50% 50%, transparent 0%, black 46%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, transparent 0%, black 46%)',
        }}
        initial={{ scale: 0.3, rotate: 0 }}
        animate={{ scale: 2.1, rotate: 16 }}
        transition={{ duration: 1.1, ease: 'easeIn' }}
      />
    </motion.div>
  )
}

export default function Page() {
  const [phase, setPhase] = useState<Phase>({ name: 'intro' })
  const [direction, setDirection] = useState<Direction>('in')
  const [warpKey, setWarpKey] = useState(0)
  const [easterKey, setEasterKey] = useState(0)
  const reduced = useReducedMotion()

  const {
    progress,
    heartUnlocked,
    allSecretsFound,
    constellationSolved,
    markExplored,
    discoverSecret,
    completeConstellation,
    addDream,
    removeDream,
    toggleDreamDone,
    ackHeartNotice,
    ackSecretKeeper,
    resetProgress,
    setWishFor2027,
  } = useUniverseProgress()

  const triggerEasterEgg = useCallback(() => {
    audio.celebrate()
    setEasterKey((key) => key + 1)
  }, [])

  // Secret word listener: typing the configured word anywhere triggers the #SOUL shower.
  useEffect(() => {
    const secret = personal.secretWord.trim().toLowerCase()
    if (!secret) return
    let buffer = ''
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
      buffer = (buffer + event.key.toLowerCase()).slice(-secret.length)
      if (buffer === secret) {
        buffer = ''
        triggerEasterEgg()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [triggerEasterEgg])

  // Shift ambient music mood softly as the visitor moves between worlds.
  useEffect(() => {
    if (phase.name === 'planet') audio.setMood(phase.id)
    else if (phase.name === 'heart') audio.setMood('heart')
    else if (phase.name === 'finale') audio.setMood('finale')
    else audio.setMood('default')
  }, [phase])

  // Ambient music waits for the first gesture, then resumes if the visitor left it on.
  useEffect(() => {
    audio.hydratePrefs()
    const resume = () => audio.resumeIfPreferred()
    window.addEventListener('pointerdown', resume, { once: true })
    window.addEventListener('keydown', resume, { once: true })
    return () => {
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', resume)
    }
  }, [])

  // Opening a world quietly marks it explored on the star map.
  useEffect(() => {
    if (phase.name === 'planet') markExplored(phase.id)
  }, [phase, markExplored])

  const go = useCallback(
    (next: Phase, nextDirection: Direction) => {
      setDirection(nextDirection)
      if (nextDirection === 'in' && !reduced) setWarpKey((key) => key + 1)
      setPhase(next)
    },
    [reduced],
  )

  const enterGalaxy = () => {
    audio.sparkle()
    audio.resumeIfPreferred()
    go({ name: 'galaxy' }, 'in')
  }

  const backToGalaxy = useCallback(() => go({ name: 'galaxy' }, 'out'), [go])

  const variants: Variants = reduced
    ? {
        enter: { opacity: 0 },
        center: { opacity: 1, transition: { duration: 0.25 } },
        exit: { opacity: 0, transition: { duration: 0.2 } },
      }
    : {
        enter: (dir: Direction) => (dir === 'in' ? { opacity: 0, scale: 1.16 } : { opacity: 0, scale: 0.92 }),
        center: {
          opacity: 1,
          scale: 1,
          transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
        },
        exit: (dir: Direction) =>
          dir === 'in'
            ? { opacity: 0, scale: 0.9, transition: { duration: 0.5, ease: [0.7, 0, 0.84, 0] } }
            : { opacity: 0, scale: 1.1, transition: { duration: 0.5, ease: [0.7, 0, 0.84, 0] } },
      }

  const screenKey = phase.name === 'planet' ? `planet-${phase.id}` : phase.name

  const renderPhase = () => {
    switch (phase.name) {
      case 'intro':
        return <Intro onEnter={enterGalaxy} onSecretTap={triggerEasterEgg} />
      case 'galaxy':
        return (
          <Galaxy
            exploredIds={progress.explored}
            heartUnlocked={heartUnlocked}
            constellationSolved={constellationSolved}
            secretIds={progress.secrets}
            allSecretsFound={allSecretsFound}
            heartNoticeSeen={progress.heartNoticeSeen}
            secretKeeperSeen={progress.secretKeeperSeen}
            onSelectPlanet={(id) => go({ name: 'planet', id }, 'in')}
            onOpenHeart={() => go({ name: 'heart' }, 'in')}
            onHome={() => go({ name: 'intro' }, 'out')}
            onConstellationSolved={completeConstellation}
            onSecret={discoverSecret}
            onHeartNoticeSeen={ackHeartNotice}
            onSecretKeeperSeen={ackSecretKeeper}
          />
        )
      case 'planet':
        switch (phase.id) {
          case 'memory':
            return <MemoryLane onBack={backToGalaxy} />
          case 'little':
            return <LittleThings onBack={backToGalaxy} />
          case 'firsts':
            return <OurFirsts onBack={backToGalaxy} />
          case 'tomorrow':
            return (
              <Tomorrowland
                onBack={backToGalaxy}
                customDreams={progress.customDreams}
                completedDreamIds={progress.completedDreams}
                onAddDream={addDream}
                onRemoveDream={removeDream}
                onToggleDreamDone={toggleDreamDone}
              />
            )
        }
        break
      case 'heart':
        return <HeartFinale onFinale={() => go({ name: 'finale' }, 'in')} />
      case 'finale':
        return (
          <Hello2027
            onRestart={() => go({ name: 'intro' }, 'out')}
            onResetProgress={() => {
              resetProgress()
              go({ name: 'intro' }, 'out')
            }}
            wish={progress.wishFor2027}
            onSaveWish={setWishFor2027}
            onSecretTap={triggerEasterEgg}
          />
        )
    }
  }

  return (
    <div className="relative min-h-[100svh] w-full bg-midnight">
      <FilmAtmosphere />

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={screenKey}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="fixed inset-0 z-10 overflow-y-auto overflow-x-hidden"
        >
          {renderPhase()}
        </motion.div>
      </AnimatePresence>

      {warpKey > 0 && !reduced && <Warp id={warpKey} />}

      <HeartShower activeKey={easterKey} onDone={() => setEasterKey(0)} />

      <AudioControls className="fixed right-4 top-4 z-40 sm:right-6 sm:top-5" />
    </div>
  )
}
