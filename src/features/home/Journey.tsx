import { useLocale, useTranslations } from 'next-intl'
import { Brackets } from '@/brand/Brackets'
import { SectionHead } from '@/components/layout/SectionHead'
import { company } from '@/content/company'

/** Each step's brackets stand taller than the last, as the logo grows into brackets on manual page 33. */
export function Journey() {
  const t = useTranslations('home')
  const locale = useLocale()
  return (
    <section data-section="journey" className="bg-green text-white">
      <div className="wrap py-16 md:py-24">
        <SectionHead title={t('journeyTitle')} text={t('journeyText')} className="lg:!mb-0 [&_h2]:text-lime" />
        <ol className="grid gap-x-6 gap-y-7 lg:-mt-10 lg:grid-cols-7 lg:gap-y-0">
          {company.journey.map((step, i) => (
            <li key={step.title.en} data-step className="grid grid-cols-[auto_1fr] gap-x-5 lg:flex lg:flex-col">
              <div aria-hidden="true" className="flex lg:h-80 lg:items-end">
                <div className="journey-stem h-full min-h-16 [--bracket:0.6rem] lg:h-(--stem) lg:[--bracket:0.75rem]" style={{ '--stem': `${4.5 + i * 2.4}rem` } as React.CSSProperties}>
                  <Brackets tone="lime" className="flex h-full items-end pb-1"><span className="headline min-w-[1ch] text-center text-2xl leading-none text-lime">{i + 1}</span></Brackets>
                </div>
              </div>
              <div className="lg:mt-6">
                <h3 className="text-xl leading-snug text-lime">{step.title[locale]}</h3>
                <p className="mt-1.5">{step.text[locale]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
