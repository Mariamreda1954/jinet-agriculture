import { useTranslations } from 'next-intl'
import { Brackets } from '@/brand/Brackets'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  const t = useTranslations('notFound')
  return (
    <section className="bg-brown text-greige">
      <div className="wrap py-16 md:py-28">
        <Brackets tone="lime" className="py-10">
          <h1 className="text-display text-lime">{t('title')}</h1>
          <p className="my-6 font-subtitle text-xl">{t('text')}</p>
          <ButtonLink href="/" look="lime">{t('home')}</ButtonLink>
        </Brackets>
      </div>
    </section>
  )
}
