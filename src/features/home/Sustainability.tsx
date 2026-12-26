import { useLocale, useTranslations } from 'next-intl'
import { ButtonLink } from '@/components/ui/Button'
import { Photo } from '@/components/ui/Photo'
import { company } from '@/content/company'

export function Sustainability() {
  const t = useTranslations('home')
  const locale = useLocale()
  const { commitment, pillars } = company.sustainability
  return (
    <section data-section="sustainability" className="bg-brown text-white">
      <div className="grid lg:grid-cols-[1fr_1.5fr]">
        <div className="relative min-h-72"><Photo name="soil-seedling" sizes="(min-width: 64rem) 40vw, 100vw" /></div>
        <div className="px-5 py-16 md:px-10 md:py-24 lg:px-16">
          <h2 className="text-title text-lime">{t('sustainabilityTitle')}</h2>
          <p className="mt-4 max-w-2xl font-subtitle text-xl">{commitment[locale]}</p>
          <ul className="my-12 grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {pillars.map((pillar) => (
              <li key={pillar.title.en}>
                <h3 className="text-heading text-lime">{pillar.title[locale]}</h3>
                <p className="mt-1.5">{pillar.text[locale]}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href="/sustainability" look="lime">{t('sustainabilityLink')}</ButtonLink>
        </div>
      </div>
    </section>
  )
}
