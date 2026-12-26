export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 14" aria-hidden="true" className={`arrow w-5 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M0 7h18M12 1l6 6-6 6" />
    </svg>
  )
}
