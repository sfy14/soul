/** Tiny colour helpers for the hand-painted gradients used across the universe. */

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function rgba(rgb: string, alpha: number): string {
  return `rgba(${rgb}, ${alpha})`
}
