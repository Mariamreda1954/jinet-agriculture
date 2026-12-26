import { useLocale, useTranslations } from 'next-intl'
import { FactValue } from '@/components/ui/FactValue'
import type { Figure } from '@/content/company'
import type { Fact } from '@/content/types'
import { readEnv } from '@/lib/env'
import { visibleFact } from '@/lib/facts'

/** Disappears completely when Jinet has confirmed none of the figures. */
export function Figures({ figures }: { figures: Fact<Figure>[] }) {
  const t = useTranslations('home')
  const locale = useLocale()
  const { siteEnv } = readEnv(process.env)
  const shown = figures.filter((figure) => visibleFact(figure, siteEnv))
  if (shown.length === 0) return null
  return (
    <section data-section="figures" aria-label={t('figures')} className="bg-greige text-green">
      <dl className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:py-12 lg:flex lg:justify-between">
        {shown.map((figure) => (
          <div key={figure.value.label.en} className="flex flex-col-reverse justify-end">
            <dt className="font-subtitle text-brown"><FactValue fact={figure}>{({ label }) => label[locale]}</FactValue></dt>
            {/* Kept left to right, or Arabic would move the plus sign to the front. */}
            <dd className="headline text-[clamp(2rem,1.4rem+1.8vw,3.25rem)] leading-tight"><bdi dir="ltr">{figure.value.value[locale]}</bdi></dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
