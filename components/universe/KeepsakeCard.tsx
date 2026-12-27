'use client'

import { Download, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { audio } from '@/lib/ambient-audio'
import { finale, keepsake } from '@/lib/universe-content'
import GlowButton from './GlowButton'

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines
}

function drawHeartConstellation(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
  const points: [number, number][] = [
    [0, -0.35],
    [-0.55, -0.85],
    [-1.05, -0.3],
    [-0.7, 0.35],
    [0, 0.95],
    [0.7, 0.35],
    [1.05, -0.3],
    [0.55, -0.85],
  ]

  ctx.save()
  ctx.strokeStyle = 'rgba(244, 168, 207, 0.72)'
  ctx.lineWidth = 2
  ctx.shadowColor = 'rgba(244, 168, 207, 0.85)'
  ctx.shadowBlur = 14
  ctx.beginPath()
  points.forEach(([x, y], index) => {
    const px = cx + x * scale
    const py = cy + y * scale
    if (index === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.closePath()
  ctx.stroke()

  points.forEach(([x, y]) => {
    const px = cx + x * scale
    const py = cy + y * scale
    const glow = ctx.createRadialGradient(px, py, 0, px, py, 16)
    glow.addColorStop(0, 'rgba(255, 245, 255, 0.98)')
    glow.addColorStop(0.35, 'rgba(255, 213, 154, 0.65)')
    glow.addColorStop(1, 'rgba(255, 213, 154, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(px, py, 16, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#FFF5FF'
    ctx.beginPath()
    ctx.arc(px, py, 3.8, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.restore()
}

export default function KeepsakeCardButton({ wish }: { wish: string | null }) {
  const [busy, setBusy] = useState(false)

  const download = async () => {
    if (busy) return
    setBusy(true)
    audio.sparkle()
    try {
      const width = 1200
      const height = 1500
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Midnight-to-sunrise cosmic backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, height)
      bg.addColorStop(0, '#080B20')
      bg.addColorStop(0.45, '#1F1644')
      bg.addColorStop(0.78, '#4D2352')
      bg.addColorStop(1, '#7C3D43')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      // Soft auroras
      const auraA = ctx.createRadialGradient(width * 0.25, height * 0.24, 10, width * 0.25, height * 0.24, 520)
      auraA.addColorStop(0, 'rgba(139, 104, 207, 0.45)')
      auraA.addColorStop(1, 'rgba(139, 104, 207, 0)')
      ctx.fillStyle = auraA
      ctx.fillRect(0, 0, width, height)

      const auraB = ctx.createRadialGradient(width * 0.5, height * 0.92, 10, width * 0.5, height * 0.92, 680)
      auraB.addColorStop(0, 'rgba(255, 213, 154, 0.42)')
      auraB.addColorStop(0.55, 'rgba(244, 168, 207, 0.16)')
      auraB.addColorStop(1, 'rgba(244, 168, 207, 0)')
      ctx.fillStyle = auraB
      ctx.fillRect(0, 0, width, height)

      // Starfield
      for (let i = 0; i < 160; i += 1) {
        const sx = ((i * 197.3) % 1) * width
        const sy = ((i * 353.7) % 1) * height * 0.88
        const r = 0.8 + (i % 4) * 0.65
        ctx.fillStyle =
          i % 7 === 0
            ? 'rgba(255, 213, 154, 0.85)'
            : i % 5 === 0
              ? 'rgba(244, 168, 207, 0.78)'
              : 'rgba(255, 245, 255, 0.68)'
        ctx.beginPath()
        ctx.arc(sx, sy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Delicate border frame
      ctx.strokeStyle = 'rgba(255, 245, 255, 0.18)'
      ctx.lineWidth = 2
      ctx.strokeRect(56, 56, width - 112, height - 112)

      // Eyebrow
      ctx.textAlign = 'center'
      ctx.fillStyle = 'rgba(255, 213, 154, 0.92)'
      ctx.font = '500 22px Inter, system-ui, sans-serif'
      ctx.fillText(keepsake.eyebrow.toUpperCase(), width / 2, 160)

      // Constellation heart
      drawHeartConstellation(ctx, width / 2, 430, 145)

      // Year
      const yearGrad = ctx.createLinearGradient(0, 650, 0, 820)
      yearGrad.addColorStop(0, '#FFF5FF')
      yearGrad.addColorStop(0.5, '#FFD59A')
      yearGrad.addColorStop(1, '#F4A8CF')
      ctx.fillStyle = yearGrad
      ctx.font = '500 190px Georgia, serif'
      ctx.fillText(finale.year, width / 2, 795)

      // Headline
      ctx.fillStyle = '#FFF5FF'
      ctx.font = 'italic 54px Georgia, serif'
      ctx.fillText(finale.headline, width / 2, 890)

      // Optional saved wish
      if (wish) {
        ctx.fillStyle = 'rgba(244, 168, 207, 0.92)'
        ctx.font = '500 20px Inter, system-ui, sans-serif'
        ctx.fillText('A WISH SEALED FOR 2027', width / 2, 1020)

        ctx.fillStyle = 'rgba(255, 245, 255, 0.92)'
        ctx.font = 'italic 38px Georgia, serif'
        const lines = wrapText(ctx, `“${wish}”`, width - 260).slice(0, 3)
        lines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, 1085 + idx * 54)
        })
      } else {
        ctx.fillStyle = 'rgba(196, 166, 255, 0.88)'
        ctx.font = 'italic 34px Georgia, serif'
        const lines = wrapText(ctx, keepsake.subtitle, width - 280)
        lines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, 1045 + idx * 48)
        })
      }

      // Signature footer
      ctx.fillStyle = '#FFD59A'
      ctx.font = '400 32px Georgia, serif'
      ctx.fillText(finale.signature, width / 2, 1340)

      const url = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `our-little-universe-${finale.year}.png`
      link.href = url
      link.click()
    } finally {
      setBusy(false)
    }
  }

  return (
    <GlowButton variant="ghost" onClick={download} disabled={busy} className="px-7 py-3.5">
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Download className="h-4 w-4" aria-hidden="true" />
      )}
      {busy ? keepsake.downloadingLabel : keepsake.buttonLabel}
    </GlowButton>
  )
}
