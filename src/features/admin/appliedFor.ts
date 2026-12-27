import type { Application } from '@/lib/api'

export const appliedFor = ({ careerId, careerTitle, position }: Application) =>
  careerId !== null ? careerTitle : `General application${position ? `: ${position}` : ''}`
