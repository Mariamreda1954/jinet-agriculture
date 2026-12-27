import { careerText } from '@/features/careers/careerText'
import type { Career } from '@/lib/api'
import { readEnv } from '@/lib/env'
import { visibleFact } from '@/lib/facts'
import { siteName } from '@/lib/seo'
import { company } from './company'
import { images } from './images'
import type { Article } from './news'
import type { Locale } from './types'

const publisher = (locale: Locale) => ({ '@type': 'Organization', name: siteName(locale), url: readEnv(process.env).siteUrl })

export function organisation(locale: Locale) {
  const { address, phone, fax, email } = company.contact
  return {
    ...publisher(locale),
    logo: `${readEnv(process.env).siteUrl}/share-${locale}.png`,
    telephone: phone,
    faxNumber: fax,
    email,
    address: { '@type': 'PostalAddress', streetAddress: address[locale], addressCountry: 'EG' },
  }
}

export function newsArticle(article: Article, locale: Locale) {
  const { siteEnv, siteUrl } = readEnv(process.env)
  const date = visibleFact(article.date, siteEnv)
  return {
    '@type': 'NewsArticle',
    headline: article.title[locale],
    description: article.summary[locale],
    image: `${siteUrl}${images[article.image].src}`,
    inLanguage: locale,
    publisher: publisher(locale),
    ...(date && { datePublished: date.value }),
  }
}

export function jobPosting(career: Career, locale: Locale) {
  const { title, location, responsibilities, skills, qualifications } = careerText(career, locale)
  // Google reads this text as HTML, so the backend's words must not count as tags.
  const list = (items: string[]) => `<ul>${items.map((item) => `<li>${item.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('')}</ul>`
  return {
    '@type': 'JobPosting',
    title,
    description: [responsibilities, skills, qualifications].map(list).join(''),
    datePosted: career.createdAt.slice(0, 10),
    employmentType: career.type === 'part_time' ? 'PART_TIME' : 'FULL_TIME',
    hiringOrganization: publisher(locale),
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: location, addressCountry: 'EG' } },
  }
}
