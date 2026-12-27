'use client'

import { useEffect, useState } from 'react'

/**
 * Tracks a subtle normalized pointer offset (-1..1) for gentle cosmic parallax.
 * Respects reduced-motion preferences and skips touch-only devices.
 */
export function useParallax(disabled = false) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      setOffset({ x: 0, y: 0 })
      return
    }
    const fine = window.matchMedia('(pointer: fine)')
    if (!fine.matches) return

    let frame = 0
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    const tick = () => {
      currentX += (targetX - currentX) * 0.08
      currentY += (targetY - currentY) * 0.08
      setOffset({ x: currentX, y: currentY })
      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        frame = window.requestAnimationFrame(tick)
      } else {
        frame = 0
      }
    }

    const onMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1
      targetY = (event.clientY / window.innerHeight) * 2 - 1
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const onLeave = () => {
      targetX = 0
      targetY = 0
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [disabled])

  return offset
}
