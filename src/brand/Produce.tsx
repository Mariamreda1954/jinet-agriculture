import type { ReactNode } from 'react'

/** The produce drawings of the design (docs/sources/mockup.html). Decorative only. */
const circles = (r: number, points: [number, number][]) => points.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)

/** One carrot is 40 by 140. */
const carrot = 'M4 0h32a4 4 0 014 5L26 128q-6 16-12 0L0 5A4 4 0 014 0z'

export const BerryPyramid = () => (
  <svg aria-hidden="true" viewBox="0 0 300 220" className="w-full max-w-[340px] fill-burgundy">
    {circles(26, [[150, 40], [108, 104], [192, 104], [62, 168], [150, 168], [238, 168]])}
  </svg>
)

export const CarrotRow = () => (
  <svg aria-hidden="true" viewBox="0 0 260 150" className="w-full max-w-[300px] fill-orange">
    {[0, 52, 104, 156, 208].map((x) => <path key={x} d={carrot} transform={`translate(${x})`} />)}
  </svg>
)

export const produceKinds = ['berries', 'oranges', 'carrots', 'greens'] as const
export type ProduceKind = (typeof produceKinds)[number]

const tiles: Record<ProduceKind, { fill: string; body: ReactNode }> = {
  berries: { fill: 'fill-burgundy', body: circles(14, [[60, 18], [36, 52], [84, 52]]) },
  oranges: { fill: 'fill-orange', body: circles(30, [[40, 50], [82, 50]]) },
  carrots: { fill: 'fill-orange', body: [14, 46, 78].map((x) => <path key={x} d={carrot} transform={`translate(${x}) scale(.7)`} />) },
  greens: { fill: 'fill-green', body: [8, 36, 64, 92].map((x) => <rect key={x} x={x} y="6" width="20" height="88" rx="10" />) },
}

export const ProduceShape = ({ kind }: { kind: ProduceKind }) => (
  <svg aria-hidden="true" viewBox="0 0 120 100" className={tiles[kind].fill}>{tiles[kind].body}</svg>
)
