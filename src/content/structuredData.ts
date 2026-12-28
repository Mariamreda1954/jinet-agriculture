import { careerText } from '@/features/careers/careerText'
import type { Career, Items } from '@/lib/api'
import { readEnv } from '@/lib/env'
import { siteName } from '@/lib/seo'
import { company } from './company'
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

export function newsArticle(article: Items['news'], locale: Locale) {
  return {
    '@type': 'NewsArticle',
    headline: article.title[locale],
    description: article.summary[locale],
    image: new URL(article.photo.src, readEnv(process.env).siteUrl).href,
    inLanguage: locale,
    publisher: publisher(locale),
    ...(article.date?.verified && { datePublished: article.date.value }),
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
