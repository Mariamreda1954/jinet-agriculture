import { useLocale } from 'next-intl'
import { BerryPyramid, CarrotRow } from '@/brand/Produce'
import { panels } from '@/content/pages'

/** The lime and greige pair, on the home and About pages. */
export function Panels({ first }: { first: 'committed' | 'operation' }) {
  const locale = useLocale()
  return (
    <section className="pan">
      <div className="p1"><h2>{panels[first][locale]}</h2><BerryPyramid /></div>
      <div className="p2"><h2>{panels.excellence[locale]}</h2><CarrotRow /></div>
    </section>
  )
}
