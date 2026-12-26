import { useLocale, useTranslations } from 'next-intl'
import { Brackets } from '@/brand/Brackets'
import { ButtonLink } from '@/components/ui/Button'
import { Photo } from '@/components/ui/Photo'
import { company } from '@/content/company'

export function Hero() {
  const t = useTranslations()
  const locale = useLocale()
  const { title, text, image } = company.hero
  return (
    <section data-section="hero" className="relative bg-green lg:flex lg:min-h-[min(calc(100svh-5rem),52rem)] lg:items-end">
      <div className="relative h-[42svh] lg:absolute lg:inset-0 lg:h-auto"><Photo name={image} sizes="100vw" eager /></div>
      <div className="relative bg-green p-5 text-white md:p-8 lg:w-[min(54%,52rem)] lg:p-10">
        <Brackets tone="lime" className="py-6 lg:py-12">
          <h1 className="text-[clamp(2.25rem,1.4rem+3.2vw,4.25rem)] leading-[1.06] text-lime">{title[locale]}</h1>
          <p className="mt-5 max-w-xl font-subtitle text-xl">{text[locale]}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink href="/services" look="lime">{t('home.ourServices')}</ButtonLink>
            <ButtonLink href="/contact" look="outline">{t('nav.contact')}</ButtonLink>
          </div>
        </Brackets>
      </div>
    </section>
  )
}
