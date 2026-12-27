'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useRef } from 'react'
import { useParallax } from '@/lib/use-parallax'
import { intro } from '@/lib/universe-content'
import CosmicCanvas from './CosmicCanvas'
import GlowButton from './GlowButton'
import Planet from './Planet'
import ShootingStar from './ShootingStar'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.32, delayChildren: 0.45 } },
}

const item = {
  hidden: { opacity: 0, y: 22, filter: 'blur(10px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.25, ease: [0.16, 1, 0.3, 1] as const },
  },
}

export default function Intro({
  onEnter,
  onSecretTap,
}: {
  onEnter: () => void
  onSecretTap?: () => void
}) {
  const reduced = useReducedMotion()
  const parallax = useParallax(!!reduced)
  const tapRef = useRef({ count: 0, timer: 0 })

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

  return (
    <section
      aria-label="Our Little Universe"
      className="relative flex h-[100svh] min-h-[600px] w-full flex-col items-center overflow-hidden"
    >
      {/* deep midnight base */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(125% 95% at 50% 46%, #2f2160 0%, #191743 34%, #0d1130 62%, #080b20 100%)',
        }}
      />

      {/* drifting nebula veils */}
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -left-[12%] top-[4%] h-[58vh] w-[58vh] rounded-full opacity-60 mix-blend-screen blur-[80px]"
        style={{
          background: 'radial-gradient(circle, rgba(139,104,207,0.8) 0%, rgba(51,36,93,0.3) 48%, transparent 70%)',
          ['--drift-duration' as string]: '28s',
        }}
      />
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -right-[8%] bottom-[2%] h-[52vh] w-[52vh] rounded-full opacity-50 mix-blend-screen blur-[90px]"
        style={{
          background: 'radial-gradient(circle, rgba(244,168,207,0.7) 0%, rgba(125,173,255,0.22) 50%, transparent 72%)',
          ['--drift-duration' as string]: '34s',
          ['--drift-delay' as string]: '-8s',
        }}
      />
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute left-[28%] top-[52%] h-[40vh] w-[40vh] rounded-full opacity-30 mix-blend-screen blur-[100px]"
        style={{
          background: 'radial-gradient(circle, rgba(125,173,255,0.8) 0%, transparent 68%)',
          ['--drift-duration' as string]: '22s',
          ['--drift-delay' as string]: '-4s',
        }}
      />

      {/* distant spiral galaxy + starfield */}
      <CosmicCanvas
        variant="galaxy"
        galaxyCenterX={0.77}
        galaxyCenterY={0.27}
        galaxyScale={0.34}
        galaxyOpacity={0.95}
      />
      <ShootingStar />

      {/* the planet floating at the centre of everything */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[42%] w-[min(92vw,640px)] -translate-x-1/2 -translate-y-1/2 md:w-[min(64vw,700px)]"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.78 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0.6 : 2.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className="will-change-transform"
          style={{ transform: `translate3d(${parallax.x * -12}px, ${parallax.y * -8}px, 0)` }}
        >
          <Planet
            src="/images/hero-planet.png"
            alt=""
            aura="#F4A8CF"
            accent="#C4A6FF"
            orbitRing
            priority
            glow={1.05}
            className="opacity-90 md:opacity-95"
          />
        </div>
      </motion.div>

      {/* scrim so the words stay effortlessly readable over the light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 46% at 50% 46%, rgba(8,11,32,0.44) 0%, rgba(8,11,32,0.18) 55%, transparent 100%)',
        }}
      />

      {/* copy */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-20 text-center sm:px-8"
      >
        <motion.p
          variants={item}
          className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[10px] font-medium uppercase tracking-[0.2em] text-lavender/90 sm:text-xs sm:tracking-[0.34em]"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          {intro.eyebrow}
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
        </motion.p>

        <motion.h1
          variants={item}
          className="mt-6 max-w-4xl text-balance font-serif text-[clamp(2.25rem,6.2vw,5rem)] font-medium leading-[1.04] tracking-[-0.01em] text-starlight [text-shadow:0_2px_40px_rgba(8,11,32,0.85)]"
        >
          {intro.headlineLineOne}
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-5 max-w-2xl text-balance font-serif text-[clamp(1.25rem,2.9vw,2.1rem)] font-light italic leading-snug text-blush [text-shadow:0_2px_30px_rgba(8,11,32,0.9)]"
        >
          {intro.headlineLineTwo}
        </motion.p>

        <motion.div variants={item} className="mt-10">
          <GlowButton onClick={onEnter} className="px-9 py-4 text-base">
            {intro.cta}
          </GlowButton>
        </motion.div>
      </motion.div>

      <motion.button
        type="button"
        onClick={handleFooterTap}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 2.4, duration: 1.4 }}
        title="Psst... double-tap for a hidden spark"
        className="absolute bottom-5 left-0 right-0 z-10 mx-auto max-w-[92vw] cursor-pointer px-4 text-center text-[11px] leading-relaxed tracking-[0.22em] text-lavender/70 transition-colors hover:text-starlight sm:text-xs"
      >
        {intro.footer}
      </motion.button>
    </section>
  )
}
