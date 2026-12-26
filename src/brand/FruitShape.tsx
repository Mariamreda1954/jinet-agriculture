import type { ReactNode } from 'react'

/** Abstract produce shapes, redrawn from manual page 30. Decorative only. */
export const fruitKinds = ['tomato', 'cranberry', 'orange', 'cucumber', 'pea', 'carrot'] as const
export type FruitKind = (typeof fruitKinds)[number]

type Shape = { viewBox: string; fill: string; body: ReactNode }

const dots = (r: number, points: [number, number][]) => points.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)

const shapes: Record<FruitKind, Shape> = {
  tomato: { viewBox: '0 0 146 80', fill: '#E40032', body: dots(20.5, [[20.5, 28], [102, 21], [81, 56], [123, 58]]) },
  cranberry: {
    viewBox: '0 0 106 86', fill: '#A61932',
    body: dots(7.2, [[27, 8], [74, 8], [83, 40], [36, 47], [15, 59], [29, 59], [8, 71], [22, 71], [36, 71], [48, 78], [61, 72], [73, 78], [86, 78], [98, 71]]),
  },
  orange: { viewBox: '0 0 110 56', fill: '#FF6800', body: dots(27.5, [[27.5, 28], [82.5, 28]]) },
  cucumber: {
    viewBox: '0 0 109 84', fill: 'currentColor',
    body: [0, 28.5, 57, 85.5].map((x) => <rect key={x} x={x} width="23.5" height="84" rx="11.75" />),
  },
  pea: {
    viewBox: '0 0 106 78', fill: 'currentColor',
    body: dots(2.9, [
      [4, 9], [13, 29], [22, 20], [24, 28], [25, 42], [33, 20], [32, 33], [38, 28], [4, 64], [31, 52], [41, 47], [46, 59], [47, 70],
      [50, 41], [53, 29], [56, 19], [58, 34], [55, 53], [57, 66], [63, 27], [66, 43], [70, 16], [71, 35], [74, 23], [77, 55], [79, 12],
      [81, 30], [84, 18], [88, 24], [91, 4], [94, 15], [96, 50], [101, 5], [103, 12], [93, 74],
    ]),
  },
  carrot: {
    viewBox: '0 0 104 84', fill: '#FF6800',
    body: [0, 36, 72].map((x) => (
      <path key={x} transform={`translate(${x})`} d="M5 0H27Q33 0 31.6 6L20.4 80Q19.6 84 16 84T11.6 80L.4 6Q-1 0 5 0Z" />
    )),
  },
}

/** Cucumbers and peas take the text colour, so they can be green or lime to suit the panel. */
export function FruitShape({ kind, className = '' }: { kind: FruitKind; className?: string }) {
  const { viewBox, fill, body } = shapes[kind]
  return <svg aria-hidden="true" viewBox={viewBox} fill={fill} className={`block ${className}`}>{body}</svg>
}
