import { useLocale, useTranslations } from 'next-intl'
import { Brackets } from '@/brand/Brackets'
import { ButtonLink } from '@/components/ui/Button'
import { Photo } from '@/components/ui/Photo'
import { company } from '@/content/company'

export function About() {
  const t = useTranslations()
  const locale = useLocale()
  const { about, parent } = company
  return (
    <section data-section="about" className="wrap grid items-center gap-12 py-16 md:py-28 lg:grid-cols-2 lg:gap-20">
      <div>
        <h2 className="text-title text-green">{about.title[locale]}</h2>
        <p className="mt-6 max-w-xl text-lg">{about.text[locale]}</p>
        <p className="mt-6 font-subtitle text-xl text-brown"><a href={parent.url} className="underline decoration-1 underline-offset-4 hover:decoration-2">{t('site.tagline')}</a></p>
        <ButtonLink href="/about" className="mt-8">{t('home.aboutLink')}</ButtonLink>
      </div>
      <Brackets tone="green">
        <div className="relative my-3 aspect-5/4"><Photo name={about.image} sizes="(min-width: 64rem) 44vw, 90vw" /></div>
      </Brackets>
    </section>
  )
}
