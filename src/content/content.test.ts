import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { company } from './company'
import { images } from './images'
import * as pages from './pages'
import { legal } from './legal'
import { articles } from './news'
import { products } from './products'
import { projects } from './projects'
import { services } from './services'

const everything = { company, services, projects, products, articles, legal, images, pages }

/** Visits every { en, ar } pair in the content. */
function pairs(value: unknown, path: string, found: [string, { en: unknown; ar: unknown }][] = []) {
  if (value && typeof value === 'object') {
    if ('en' in value && 'ar' in value) found.push([path, value as { en: unknown; ar: unknown }])
    else for (const [key, child] of Object.entries(value)) pairs(child, `${path}.${key}`, found)
  }
  return found
}
const all = pairs(everything, 'content')

// The client asked for the parent company to be left out of the whole site.
it('never names the parent company', () => {
  const messages = ['en', 'ar'].map((locale) => readFileSync(`messages/${locale}.json`, 'utf8'))
  for (const text of [JSON.stringify(everything), ...messages]) expect(text.match(/.{0,40}(hassan ?allam|حسن علام|subsidiary).{0,20}/gi) ?? []).toEqual([])
})

it('has the agreed number of entries', () => {
  expect([services.length, projects.length, products.length, articles.length]).toEqual([6, 6, 9, 4])
})

it('is complete in both languages', () => {
  expect(all.length).toBeGreaterThan(200)
  for (const [path, { en, ar }] of all) {
    const [a, b] = [[en].flat(), [ar].flat()] as string[][]
    expect(a!.length, path).toBeGreaterThan(0)
    expect(b!.length, path).toBe(a!.length)
    for (const text of [...a!, ...b!]) expect(text.trim(), path).not.toBe('')
  }
})

it('never shows English sentences on Arabic pages', () => {
  for (const [path, { ar }] of all) {
    for (const text of [ar].flat() as string[]) {
      if (/[a-z]{3}.* .*[a-z]{3}/i.test(text)) expect(text, path).toMatch(/[\u0600-\u06ff]/)
    }
  }
})

it('has unique slugs', () => {
  for (const list of [services, projects, products, articles]) {
    const slugs = list.map((item) => item.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  }
})

it('links projects only to real services', () => {
  const known = services.map((s) => s.slug)
  for (const project of projects) for (const slug of project.serviceSlugs) expect(known, project.slug).toContain(slug)
})

it('gives every service at least one project', () => {
  for (const { slug } of services) expect(projects.some((p) => p.serviceSlugs.includes(slug)), slug).toBe(true)
})

it('points every image at a real file', () => {
  for (const [name, image] of Object.entries(images)) expect(existsSync(`public${image.src}`), name).toBe(true)
})

it('keeps unconfirmed claims out of ordinary text, where they could not be hidden', () => {
  const withoutFacts = JSON.stringify(everything, (_, value) => (value && typeof value === 'object' && 'verified' in value ? undefined : value))
  expect(withoutFacts).not.toMatch(/40%|12,000\+|150,000|1,500\+|20\+|أكثر من 20|ISO ?\d|HACCP|GlobalG|certified (farm|organic)/i)
})

it('keeps the language redirect away from every public file', () => {
  const pattern = new RegExp(`^${readFileSync('src/proxy.ts', 'utf8').match(/matcher: \['(.*)'\]/)![1]!.replaceAll('\\\\', '\\')}$`)
  for (const name of readdirSync('public', { withFileTypes: true })) expect(`/${name.name}${name.isDirectory() ? '/x.jpg' : ''}`, 'add it to src/proxy.ts').not.toMatch(pattern)
  for (const path of ['/robots.txt', '/sitemap.xml', '/icon.svg', '/favicon.ico', '/api/careers', '/admin', '/_next/image']) expect(path).not.toMatch(pattern)
  for (const path of ['/', '/en', '/foo.txt', '/wp-login.php', '/administrator', '/api-docs']) expect(path).toMatch(pattern)
})
