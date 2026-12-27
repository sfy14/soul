'use client'

import { useEffect, useRef, useState } from 'react'

const TRAIL_LENGTH = 9
const DOT_STYLES = Array.from({ length: TRAIL_LENGTH }, (_, index) => {
  const size = index === 0 ? 18 : Math.max(5, 15 - index)
  const background =
    index === 0
      ? 'radial-gradient(circle, rgba(255,245,255,0.95) 0%, rgba(255,213,154,0.55) 42%, transparent 72%)'
      : index % 2 === 0
        ? 'radial-gradient(circle, rgba(244,168,207,0.8) 0%, transparent 70%)'
        : 'radial-gradient(circle, rgba(196,166,255,0.8) 0%, transparent 70%)'
  return { size, background }
})

/** A delicate comet of light that follows a fine pointer inside the puzzle. */
export default function CursorTrail({ active }: { active: boolean }) {
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([])
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!active) return
    setEnabled(true)

    const positions = Array.from({ length: TRAIL_LENGTH }, () => ({ x: -200, y: -200 }))
    const target = { x: -200, y: -200 }
    let visible = false

    const onMove = (event: PointerEvent) => {
      target.x = event.clientX
      target.y = event.clientY
      visible = true
    }
    const onLeave = () => {
      visible = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    let frame = 0
    const tick = () => {
      positions[0].x += (target.x - positions[0].x) * 0.45
      positions[0].y += (target.y - positions[0].y) * 0.45
      for (let i = 1; i < TRAIL_LENGTH; i++) {
        positions[i].x += (positions[i - 1].x - positions[i].x) * 0.36
        positions[i].y += (positions[i - 1].y - positions[i].y) * 0.36
      }
      dotRefs.current.forEach((el, index) => {
        if (!el) return
        const point = positions[index]
        const scale = visible ? 1 - index * 0.07 : 0.2
        el.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%) scale(${scale})`
        el.style.opacity = visible ? `${Math.max(0, 0.7 - index * 0.065)}` : '0'
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [active])

  if (!active) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      style={{ display: enabled ? 'block' : 'none' }}
    >
      {DOT_STYLES.map((dot, index) => (
        <span
          key={index}
          ref={(el) => {
            dotRefs.current[index] = el
          }}
          className="absolute left-0 top-0 rounded-full"
          style={{
            width: dot.size,
            height: dot.size,
            background: dot.background,
            filter: 'blur(0.3px)',
            opacity: 0,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  )
}
