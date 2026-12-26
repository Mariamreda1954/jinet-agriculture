import { useTranslations } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { use } from 'react'
import { CtaBand } from '@/components/layout/CtaBand'
import { company } from '@/content/company'
import type { Locale } from '@/content/types'
import { About } from '@/features/home/About'
import { Figures } from '@/features/home/Figures'
import { Hero } from '@/features/home/Hero'
import { Journey } from '@/features/home/Journey'
import { News } from '@/features/home/News'
import { Products } from '@/features/home/Products'
import { Projects } from '@/features/home/Projects'
import { Services } from '@/features/home/Services'
import { Sustainability } from '@/features/home/Sustainability'

export default function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = use(params)
  setRequestLocale(locale)
  const t = useTranslations('home')
  const { title, text } = company.partnership
  return (
    <>
      <Hero />
      <Figures figures={company.figures} />
      <About />
      <Services />
      <Journey />
      <Projects />
      <Products />
      <Sustainability />
      <News />
      <CtaBand title={title[locale]} text={text[locale]} href="/contact?form=partnership" label={t('partnershipLink')} />
    </>
  )
}
