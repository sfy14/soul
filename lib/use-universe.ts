'use client'

import { useSyncExternalStore } from 'react'
import { audio } from './ambient-audio'

export function useAudioState() {
  return useSyncExternalStore(audio.subscribe, audio.getSnapshot, audio.getServerSnapshot)
}
