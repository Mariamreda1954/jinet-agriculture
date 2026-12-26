import { useLocale, useTranslations } from 'next-intl'
import { Arrow } from '@/components/ui/Arrow'
import { TextLink } from '@/components/ui/TextLink'
import { services } from '@/content/services'
import { Link } from '@/i18n/navigation'

export function Services() {
  const t = useTranslations('home')
  const locale = useLocale()
  return (
    <section data-section="services" className="wrap grid gap-10 pb-16 md:pb-28 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
      <div className="self-start lg:sticky lg:top-28">
        <h2 className="text-title text-green">{t('servicesTitle')}</h2>
        <p className="mt-4 text-lg">{t('servicesText')}</p>
        <TextLink href="/services" className="mt-4 text-green">{t('servicesLink')}</TextLink>
      </div>
      <ol className="border-t border-green">
        {services.map((service, i) => (
          <li key={service.slug} className="group relative grid grid-cols-[3rem_1fr_auto] items-center gap-x-4 border-b border-green px-2 py-5 transition-colors hover:bg-lime md:grid-cols-[4.5rem_1fr_auto] md:px-4 md:py-6">
            <span aria-hidden="true" className="headline self-start text-heading text-brown">{i + 1}</span>
            <div>
              <h3 className="text-heading text-green"><Link href={`/services/${service.slug}`} className="after:absolute after:inset-0">{service.title[locale]}</Link></h3>
              <p className="mt-1">{service.summary[locale]}</p>
            </div>
            <Arrow className="text-green" />
          </li>
        ))}
      </ol>
    </section>
  )
}
