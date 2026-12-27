'use client'

/**
 * A tiny generative soundscape. No music files to host or buffer:
 * slow pads, a few soft bells and little interaction chimes are all
 * synthesized with the Web Audio API after the visitor's first gesture.
 */

export type AudioSnapshot = { musicOn: boolean; sfxOn: boolean }
export type AudioMood = 'default' | 'memory' | 'little' | 'firsts' | 'tomorrow' | 'heart' | 'finale'

const STORAGE_KEY = 'our-little-universe:audio'
const CHORD_DURATION = 9

const MOOD_CHORDS: Record<AudioMood, { chords: number[][]; filterHz: number; bells: number[] }> = {
  default: {
    chords: [
      [174.61, 261.63, 329.63, 392.0],
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 233.08, 293.66],
      [130.81, 196.0, 246.94, 293.66],
    ],
    filterHz: 900,
    bells: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
  },
  memory: {
    chords: [
      [164.81, 246.94, 329.63, 392.0],
      [130.81, 196.0, 246.94, 329.63],
      [110.0, 164.81, 220.0, 261.63],
      [123.47, 185.0, 246.94, 293.66],
    ],
    filterHz: 740,
    bells: [493.88, 523.25, 659.25, 783.99, 987.77],
  },
  little: {
    chords: [
      [196.0, 293.66, 369.99, 440.0],
      [164.81, 246.94, 293.66, 369.99],
      [146.83, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 329.63],
    ],
    filterHz: 960,
    bells: [587.33, 659.25, 739.99, 880.0, 1174.66],
  },
  firsts: {
    chords: [
      [130.81, 196.0, 261.63, 329.63],
      [146.83, 220.0, 293.66, 349.23],
      [174.61, 261.63, 329.63, 440.0],
      [196.0, 246.94, 293.66, 392.0],
    ],
    filterHz: 1020,
    bells: [523.25, 659.25, 783.99, 880.0, 1046.5],
  },
  tomorrow: {
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [220.0, 261.63, 329.63, 440.0],
      [146.83, 220.0, 293.66, 369.99],
    ],
    filterHz: 1180,
    bells: [587.33, 659.25, 783.99, 987.77, 1174.66],
  },
  heart: {
    chords: [
      [130.81, 196.0, 246.94, 329.63],
      [110.0, 164.81, 220.0, 293.66],
      [146.83, 220.0, 261.63, 349.23],
      [174.61, 261.63, 329.63, 392.0],
    ],
    filterHz: 860,
    bells: [523.25, 587.33, 659.25, 783.99, 1046.5],
  },
  finale: {
    chords: [
      [174.61, 261.63, 329.63, 440.0],
      [196.0, 246.94, 329.63, 392.0],
      [130.81, 196.0, 261.63, 329.63],
      [146.83, 220.0, 293.66, 392.0],
    ],
    filterHz: 1260,
    bells: [659.25, 783.99, 880.0, 1046.5, 1318.51],
  },
}

const SERVER_SNAPSHOT: AudioSnapshot = { musicOn: false, sfxOn: true }

class UniverseAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicBus: GainNode | null = null
  private musicFilter: BiquadFilterNode | null = null
  private sfxBus: GainNode | null = null
  private padTimer: number | null = null
  private bellTimer: number | null = null
  private chordIndex = 0
  private mood: AudioMood = 'default'
  private musicOn = false
  private sfxOn = true
  private musicPreferred = true
  private prefsLoaded = false
  private listeners = new Set<() => void>()
  private snapshot: AudioSnapshot = SERVER_SNAPSHOT

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = () => this.snapshot
  getServerSnapshot = () => SERVER_SNAPSHOT

  hydratePrefs() {
    if (this.prefsLoaded || typeof window === 'undefined') return
    this.prefsLoaded = true
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { music?: boolean; sfx?: boolean }
        if (typeof parsed.music === 'boolean') this.musicPreferred = parsed.music
        if (typeof parsed.sfx === 'boolean') this.sfxOn = parsed.sfx
      }
    } catch {
      // Ignore unreadable preferences and use the defaults.
    }
    this.emit()
  }

  /** Called from the first user gesture: starts music only if the visitor left it on. */
  resumeIfPreferred() {
    this.hydratePrefs()
    if (this.musicPreferred && !this.musicOn) void this.setMusic(true)
  }

  async setMusic(on: boolean) {
    if (typeof window === 'undefined') return
    this.musicPreferred = on
    if (on) {
      const ctx = this.ensureContext()
      if (!ctx) return
      try {
        await ctx.resume()
      } catch {
        // Some browsers reject resume outside a gesture; it will retry next time.
      }
      if (!this.musicBus) return
      const now = ctx.currentTime
      this.musicBus.gain.cancelScheduledValues(now)
      this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, now)
      this.musicBus.gain.linearRampToValueAtTime(1, now + 2)
      if (!this.musicOn) {
        this.musicOn = true
        this.startPad()
        this.emit()
      }
    } else {
      this.musicOn = false
      this.stopScheduling()
      if (this.ctx && this.musicBus) {
        const now = this.ctx.currentTime
        this.musicBus.gain.cancelScheduledValues(now)
        this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, now)
        this.musicBus.gain.linearRampToValueAtTime(0, now + 0.6)
      }
      this.emit()
    }
  }

  setMood(mood: AudioMood) {
    if (this.mood === mood) return
    this.mood = mood
    this.chordIndex = 0
    if (this.ctx && this.musicFilter) {
      const now = this.ctx.currentTime
      const targetHz = MOOD_CHORDS[mood].filterHz
      this.musicFilter.frequency.cancelScheduledValues(now)
      this.musicFilter.frequency.setValueAtTime(this.musicFilter.frequency.value, now)
      this.musicFilter.frequency.linearRampToValueAtTime(targetHz, now + 2.4)
    }
    if (this.musicOn && this.ctx && this.musicBus) {
      this.stopScheduling()
      this.startPad()
    }
  }

  setSfx(on: boolean) {
    this.sfxOn = on
    this.emit()
    if (on) this.chime(783.99)
  }

  /** Soft bell-like note for interactive moments. */
  chime(freq = 659.25) {
    if (!this.sfxOn || typeof window === 'undefined') return
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxBus) return
    if (ctx.state === 'suspended') void ctx.resume()
    this.playTone(freq, 0.11, 0.9, this.sfxBus, 'sine')
    this.playTone(freq * 2, 0.035, 0.5, this.sfxBus, 'sine')
  }

  sparkle() {
    if (!this.sfxOn || typeof window === 'undefined') return
    ;[659.25, 880, 1108.73].forEach((freq, i) => {
      window.setTimeout(() => this.chime(freq), i * 85)
    })
  }

  celebrate() {
    if (!this.sfxOn || typeof window === 'undefined') return
    ;[523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
      window.setTimeout(() => this.chime(freq), i * 110)
    })
  }

  private emit() {
    this.snapshot = { musicOn: this.musicOn, sfxOn: this.sfxOn }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ music: this.musicPreferred, sfx: this.sfxOn }),
        )
      } catch {
        // Storage can be unavailable in private modes; sound still works.
      }
    }
    this.listeners.forEach((listener) => listener())
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx
    if (typeof window === 'undefined') return null
    const Ctor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null

    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = 0.85
    master.connect(ctx.destination)

    const musicBus = ctx.createGain()
    musicBus.gain.value = 0
    const musicFilter = ctx.createBiquadFilter()
    musicFilter.type = 'lowpass'
    musicFilter.frequency.value = 900
    musicFilter.Q.value = 0.4
    musicBus.connect(musicFilter)
    musicFilter.connect(master)

    const sfxBus = ctx.createGain()
    sfxBus.gain.value = 0.55
    sfxBus.connect(master)

    this.ctx = ctx
    this.master = master
    this.musicBus = musicBus
    this.musicFilter = musicFilter
    this.sfxBus = sfxBus
    return ctx
  }

  private startPad() {
    this.stopScheduling()
    this.playChord()
    const loop = () => {
      if (!this.musicOn) return
      this.playChord()
      this.padTimer = window.setTimeout(loop, CHORD_DURATION * 1000)
    }
    this.padTimer = window.setTimeout(loop, CHORD_DURATION * 1000)
    this.scheduleBell()
  }

  private stopScheduling() {
    if (this.padTimer !== null) {
      window.clearTimeout(this.padTimer)
      this.padTimer = null
    }
    if (this.bellTimer !== null) {
      window.clearTimeout(this.bellTimer)
      this.bellTimer = null
    }
  }

  private scheduleBell() {
    if (!this.musicOn) return
    const delay = 3400 + Math.random() * 5200
    this.bellTimer = window.setTimeout(() => {
      if (!this.musicOn) return
      const scale = MOOD_CHORDS[this.mood].bells
      const freq = scale[Math.floor(Math.random() * scale.length)]
      this.playTone(freq, 0.035, 2.6, this.musicBus, 'sine')
      this.playTone(freq * 2, 0.012, 2.0, this.musicBus, 'sine')
      this.scheduleBell()
    }, delay)
  }

  private playChord() {
    const ctx = this.ctx
    const bus = this.musicBus
    if (!ctx || !bus) return
    const chords = MOOD_CHORDS[this.mood].chords
    const notes = chords[this.chordIndex % chords.length]
    this.chordIndex += 1
    const start = ctx.currentTime + 0.08
    const duration = CHORD_DURATION + 1.2

    notes.forEach((freq) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq

      const shimmer = ctx.createOscillator()
      shimmer.type = 'triangle'
      shimmer.frequency.value = freq * 1.003
      const shimmerGain = ctx.createGain()
      shimmerGain.gain.value = 0.2

      const env = ctx.createGain()
      env.gain.setValueAtTime(0, start)
      env.gain.linearRampToValueAtTime(0.055, start + 3)
      env.gain.setValueAtTime(0.055, start + duration - 3.6)
      env.gain.linearRampToValueAtTime(0, start + duration)

      osc.connect(env)
      shimmer.connect(shimmerGain)
      shimmerGain.connect(env)
      env.connect(bus)

      osc.start(start)
      shimmer.start(start)
      osc.stop(start + duration + 0.1)
      shimmer.stop(start + duration + 0.1)
    })
  }

  private playTone(
    freq: number,
    peak: number,
    duration: number,
    destination: AudioNode | null,
    type: OscillatorType,
  ) {
    const ctx = this.ctx
    if (!ctx || !destination) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.value = freq
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(peak, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(gain)
    gain.connect(destination)
    osc.start(t)
    osc.stop(t + duration + 0.05)
  }
}

export const audio = new UniverseAudio()
