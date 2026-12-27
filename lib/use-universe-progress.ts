'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { planetOrder, type Dream, type PlanetId, type SecretId } from './universe-content'

export const CONSTELLATION_STAR_COUNT = 10
const STORAGE_KEY = 'our-little-universe:progress:v1'
const SECRET_IDS: SecretId[] = ['wish', 'stars', 'letter', 'voice', 'invisible', 'proposal']

export type UniverseProgress = {
  explored: PlanetId[]
  secrets: SecretId[]
  constellationStars: number[]
  customDreams: Dream[]
  completedDreams: string[]
  heartNoticeSeen: boolean
  secretKeeperSeen: boolean
  wishFor2027: string | null
}

const EMPTY: UniverseProgress = {
  explored: [],
  secrets: [],
  constellationStars: [],
  customDreams: [],
  completedDreams: [],
  heartNoticeSeen: false,
  secretKeeperSeen: false,
  wishFor2027: null,
}

function sanitize(raw: unknown): UniverseProgress {
  if (!raw || typeof raw !== 'object') return EMPTY
  const value = raw as Record<string, unknown>
  const explored = Array.isArray(value.explored)
    ? value.explored.filter((id): id is PlanetId => planetOrder.includes(id as PlanetId))
    : []
  const secrets = Array.isArray(value.secrets)
    ? value.secrets.filter((id): id is SecretId => SECRET_IDS.includes(id as SecretId))
    : []
  const constellationStars = Array.isArray(value.constellationStars)
    ? Array.from(
        new Set(
          value.constellationStars.filter(
            (n): n is number =>
              typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < CONSTELLATION_STAR_COUNT,
          ),
        ),
      )
    : []
  const customDreams = Array.isArray(value.customDreams)
    ? value.customDreams
        .filter(
          (d): d is Dream =>
            !!d &&
            typeof d === 'object' &&
            typeof (d as Dream).id === 'string' &&
            typeof (d as Dream).title === 'string' &&
            typeof (d as Dream).description === 'string',
        )
        .slice(0, 40)
    : []
  const completedDreams = Array.isArray(value.completedDreams)
    ? Array.from(
        new Set(
          value.completedDreams.filter((id): id is string => typeof id === 'string' && id.length > 0),
        ),
      ).slice(0, 60)
    : []
  const wishFor2027 =
    typeof value.wishFor2027 === 'string' && value.wishFor2027.trim().length > 0
      ? value.wishFor2027.trim().slice(0, 320)
      : null
  return {
    explored,
    secrets,
    constellationStars,
    customDreams,
    completedDreams,
    heartNoticeSeen: value.heartNoticeSeen === true,
    secretKeeperSeen: value.secretKeeperSeen === true,
    wishFor2027,
  }
}

export function useUniverseProgress() {
  const [progress, setProgress] = useState<UniverseProgress>(EMPTY)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) setProgress(sanitize(JSON.parse(raw)))
    } catch {
      // Corrupt or unavailable storage simply starts a fresh journey.
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Progress still lives for this session if storage is blocked.
    }
  }, [progress, hydrated])

  const markExplored = useCallback((id: PlanetId) => {
    setProgress((prev) =>
      prev.explored.includes(id) ? prev : { ...prev, explored: [...prev.explored, id] },
    )
  }, [])

  const discoverSecret = useCallback((id: SecretId) => {
    setProgress((prev) =>
      prev.secrets.includes(id) ? prev : { ...prev, secrets: [...prev.secrets, id] },
    )
  }, [])

  const completeConstellation = useCallback(() => {
    setProgress((prev) => {
      const hasAllStars = prev.constellationStars.length >= CONSTELLATION_STAR_COUNT
      const hasSecret = prev.secrets.includes('stars')
      if (hasAllStars && hasSecret) return prev
      const allStars = Array.from({ length: CONSTELLATION_STAR_COUNT }, (_, index) => index)
      return {
        ...prev,
        constellationStars: hasAllStars ? prev.constellationStars : allStars,
        secrets: hasSecret ? prev.secrets : [...prev.secrets, 'stars'],
      }
    })
  }, [])

  const addDream = useCallback((dream: Dream) => {
    setProgress((prev) => ({ ...prev, customDreams: [...prev.customDreams, dream] }))
  }, [])

  const removeDream = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      customDreams: prev.customDreams.filter((dream) => dream.id !== id),
      completedDreams: prev.completedDreams.filter((dreamId) => dreamId !== id),
    }))
  }, [])

  const toggleDreamDone = useCallback((id: string) => {
    setProgress((prev) => {
      const exists = prev.completedDreams.includes(id)
      return {
        ...prev,
        completedDreams: exists
          ? prev.completedDreams.filter((dreamId) => dreamId !== id)
          : [...prev.completedDreams, id],
      }
    })
  }, [])

  const ackHeartNotice = useCallback(() => {
    setProgress((prev) => (prev.heartNoticeSeen ? prev : { ...prev, heartNoticeSeen: true }))
  }, [])

  const ackSecretKeeper = useCallback(() => {
    setProgress((prev) => (prev.secretKeeperSeen ? prev : { ...prev, secretKeeperSeen: true }))
  }, [])

  const resetProgress = useCallback(() => {
    setProgress(EMPTY)
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage removal errors in private modes.
    }
  }, [])

  const setWishFor2027 = useCallback((wish: string | null) => {
    const clean = wish ? wish.trim().slice(0, 320) : null
    setProgress((prev) => ({ ...prev, wishFor2027: clean || null }))
  }, [])

  const derived = useMemo(() => {
    const exploredCount = progress.explored.length
    const heartUnlocked = planetOrder.every((id) => progress.explored.includes(id))
    const allSecretsFound = SECRET_IDS.every((id) => progress.secrets.includes(id))
    return {
      exploredCount,
      heartUnlocked,
      secretsFound: progress.secrets.length,
      allSecretsFound,
      constellationSolved:
        progress.secrets.includes('stars') ||
        progress.constellationStars.length >= CONSTELLATION_STAR_COUNT,
    }
  }, [progress])

  return {
    progress,
    hydrated,
    ...derived,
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
  }
}
