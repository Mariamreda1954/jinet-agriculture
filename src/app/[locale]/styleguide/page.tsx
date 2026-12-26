import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Brackets, type BracketTone } from '@/brand/Brackets'
import { FruitShape, fruitKinds } from '@/brand/FruitShape'
import { Logo, type LogoTone } from '@/brand/Logo'
import type { Locale } from '@/content/types'
import { readEnv } from '@/lib/env'
import { DialogExample } from './DialogExample'

export const metadata: Metadata = { title: 'Styleguide', robots: { index: false } }

const colours = ['bg-green', 'bg-lime', 'bg-greige', 'bg-brown', 'bg-black', 'bg-white', 'bg-orange', 'bg-burgundy', 'bg-red', 'bg-yellow', 'bg-peach', 'bg-ochre', 'bg-blue', 'bg-sky']
const panels: { tone: BracketTone; className: string }[] = [
  { tone: 'lime', className: 'bg-green text-lime' },
  { tone: 'brown', className: 'bg-lime text-brown' },
  { tone: 'green', className: 'bg-greige text-green' },
  { tone: 'greige', className: 'bg-brown text-greige' },
  { tone: 'black', className: 'bg-white text-black' },
]
const logos: { tone: LogoTone; className: string }[] = [
  { tone: 'black', className: 'bg-white' }, { tone: 'white', className: 'bg-green' }, { tone: 'lime', className: 'bg-green' },
  { tone: 'green', className: 'bg-lime' }, { tone: 'brown', className: 'bg-greige' }, { tone: 'greige', className: 'bg-brown' },
]
const sample = {
  en: { headline: 'A fully fledged operation across the Egyptian culture', subtitle: 'From reclaimed land to every table.', body: 'We specialise in land reclamation: 12,000 feddans.' },
  ar: { headline: 'عمليات زراعية متكاملة تمتد عبر أرض مصر وثقافتها', subtitle: 'من الأرض المستصلحة إلى كل مائدة.', body: 'نتخصص في استصلاح الأراضي: 12,000 فدان مع Jinet.' },
}

/** Internal page for checking the brand parts against the manual. Never public. */
export default async function StyleguidePage({ params }: { params: Promise<{ locale: Locale }> }) {
  if (readEnv(process.env).siteEnv === 'production') notFound()
  const { locale } = await params
  setRequestLocale(locale)
  const text = sample[locale]
  return (
    <div className="space-y-12 p-6">
      <h1 className="text-display text-green">{text.headline}</h1>
      <h2 className="text-title">{text.headline}</h2>
      <h3 className="text-heading">{text.headline}</h3>
      <p className="font-subtitle text-2xl">{text.subtitle}</p>
      <p>{text.body}</p>
      <div className="grid grid-cols-7">{colours.map((c) => <div key={c} className={`${c} h-20 border`} />)}</div>
      <div className="grid gap-0 md:grid-cols-5">
        {panels.map(({ tone, className }, i) => (
          <div key={tone} className={`${className} p-4`}>
            <Brackets tone={tone} className="py-4"><p className="headline text-heading" style={{ minHeight: 60 + i * 70 }}>{text.headline}</p></Brackets>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 md:grid-cols-6">
        {logos.map(({ tone, className }) => (
          <div key={tone} className={`${className} space-y-6 p-6`}>
            <Logo locale={locale} tone={tone} variant="full" className="w-32" />
            <Logo locale={locale} tone={tone} variant="wordmark" className="w-32" />
            <Logo locale={locale} tone={tone} variant="icon" className="w-8" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 items-center gap-8 bg-greige p-8 text-green md:grid-cols-6">
        {fruitKinds.map((kind) => <FruitShape key={kind} kind={kind} />)}
      </div>
      <DialogExample />
    </div>
  )
}
