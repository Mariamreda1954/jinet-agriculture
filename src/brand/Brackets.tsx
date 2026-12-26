import type { ReactNode } from 'react'

export type BracketTone = 'lime' | 'green' | 'brown' | 'greige' | 'black'

const tones: Record<BracketTone, string> = {
  lime: 'text-lime', green: 'text-green', brown: 'text-brown', greige: 'text-greige', black: 'text-black',
}

/**
 * One bracket from manual page 33, using the proportions of the "J" in the logo.
 * The arm and foot are fixed; only the stem stretches. Physical left/right is deliberate:
 * the pair is symmetrical, so it must not flip in Arabic.
 */
function Side({ side, tone }: { side: 'left' | 'right'; tone: BracketTone }) {
  return (
    <span
      data-bracket={side}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 flex w-[var(--bracket)] flex-col ${tones[tone]} ${side === 'left' ? 'left-0' : 'right-0 -scale-x-100'}`}
    >
      <svg viewBox="0 0 49.13 30.69" className="block w-full shrink-0" fill="currentColor"><path d="M0 0H49.13V30.69H0Z" /></svg>
      <span className="-my-px ml-auto w-[62.5%] grow bg-current" />
      <svg viewBox="0 0 49.13 60" className="block w-full shrink-0" fill="currentColor">
        <path d="M49.13 0V7.24C49.13 64.04 .62 58.89 0 58.87V30.13C2.94 30.13 18.66 31.65 18.44 10.11V0Z" />
      </svg>
    </span>
  )
}

export function Brackets({ tone, className = '', children }: { tone: BracketTone; className?: string; children: ReactNode }) {
  return (
    <div className={`relative px-[calc(var(--bracket)*2.4)] ${className}`}>
      <Side side="left" tone={tone} />
      {children}
      <Side side="right" tone={tone} />
    </div>
  )
}
