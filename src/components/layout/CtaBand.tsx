import { useLocale } from 'next-intl'
import { Brackets } from '@/brand/Brackets'
import { Photo } from '@/components/ui/Photo'
import { cta } from '@/content/pages'
import { Link } from '@/i18n/navigation'

/** The brown band that closes every page except Get in Touch. */
export function CtaBand() {
  const locale = useLocale()
  return (
    <section className="sec band">
      <div className="w g2">
        <div>
          <p className="k">{cta.label[locale]}</p>
          <h2>{cta.title[locale]}</h2>
          <p>{cta.text[locale]}</p>
          <Link className="btn" href="/contact">{cta.link[locale]}</Link>
        </div>
        <Brackets><Photo name="design-soil" sizes="(max-width: 820px) 85vw, 460px" /></Brackets>
      </div>
    </section>
  )
}
