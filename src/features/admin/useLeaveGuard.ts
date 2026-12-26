import { useEffect, useState } from 'react'

/** While `active`, holds back clicks on links so that the page can ask first. The browser asks on closing the tab. */
export function useLeaveGuard(active: boolean) {
  const [target, setTarget] = useState<string | null>(null)
  useEffect(() => {
    if (!active) return
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      const opensElsewhere = event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link?.target === '_blank'
      if (!link?.href || opensElsewhere || link.getAttribute('href')!.startsWith('#')) return
      event.preventDefault()
      event.stopPropagation()
      setTarget(link.pathname + link.search)
    }
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('click', onClick, true)
    window.addEventListener('beforeunload', onUnload)
    return () => {
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('beforeunload', onUnload)
    }
  }, [active])
  return { target, stay: () => setTarget(null) }
}
