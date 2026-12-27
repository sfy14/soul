export type ConstellationStar = {
  id: string
  x: number
  y: number
}

/** Seven nodes that trace a heart. Their order is the puzzle's solution. */
const HEART_STARS: ConstellationStar[] = [
  { id: 'orbit', x: 50, y: 30 },
  { id: 'lyra', x: 69, y: 16 },
  { id: 'vega', x: 86, y: 38 },
  { id: 'mira', x: 74, y: 62 },
  { id: 'echo', x: 50, y: 87 },
  { id: 'nyx', x: 14, y: 38 },
  { id: 'lumen', x: 31, y: 16 },
]

/** Three look-alike lights that are not part of the heart. */
const WANDERER_STARS: ConstellationStar[] = [
  { id: 'wisp', x: 12, y: 72 },
  { id: 'drift', x: 88, y: 80 },
  { id: 'ember', x: 39, y: 62 },
]

export const CONSTELLATION_HEART_POINTS: readonly ConstellationStar[] = HEART_STARS
export const CONSTELLATION_SEQUENCE: readonly string[] = HEART_STARS.map((star) => star.id)
export const HEART_SEQUENCE_LENGTH = HEART_STARS.length

const STAR_BY_ID = new Map<string, ConstellationStar>(
  [...HEART_STARS, ...WANDERER_STARS].map((star) => [star.id, star]),
)

// Interleaved on purpose so keyboard and screen-reader order does not spell out the solution.
const DISPLAY_ORDER = [
  'orbit',
  'wisp',
  'mira',
  'lumen',
  'drift',
  'lyra',
  'echo',
  'ember',
  'vega',
  'nyx',
]

export const CONSTELLATION_STARS: readonly ConstellationStar[] = DISPLAY_ORDER.flatMap((id) => {
  const star = STAR_BY_ID.get(id)
  return star ? [star] : []
})

/** A loose cluster used for the discovery object in the galaxy. It hides the heart shape. */
export const CONSTELLATION_CLUSTER_POINTS: readonly { x: number; y: number }[] = [
  { x: 44, y: 16 },
  { x: 65, y: 23 },
  { x: 76, y: 45 },
  { x: 62, y: 68 },
  { x: 36, y: 77 },
  { x: 21, y: 54 },
  { x: 28, y: 30 },
  { x: 52, y: 47 },
]

export function getConstellationStar(id: string) {
  return STAR_BY_ID.get(id)
}

export function describeStarPosition(star: Pick<ConstellationStar, 'x' | 'y'>) {
  const horizontal = star.x < 35 ? 'left' : star.x > 65 ? 'right' : 'middle'
  const vertical = star.y < 32 ? 'upper' : star.y > 67 ? 'lower' : 'middle'
  if (horizontal === 'middle' && vertical === 'middle') return 'the center'
  if (vertical === 'middle') return `the ${horizontal} side`
  return `the ${vertical} ${horizontal === 'middle' ? 'center' : horizontal}`
}
