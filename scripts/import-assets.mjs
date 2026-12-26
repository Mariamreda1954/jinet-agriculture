// One-time import of text and photos from the live test site.
// Usage: node scripts/import-assets.mjs [text|images|all]
// Its output in content-raw/data is raw material: the site reads the hand-checked files in src/content instead.
// Images marked source: 'zip' were taken by hand from docs/sources/redesign.zip.
// Pages are cached in content-raw/ (not in Git); delete that folder to fetch again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import sharp from 'sharp'

const SITE = 'https://eminent-ivory-barracuda-42.hostingersite.com'
const what = process.argv[2] ?? 'all'
const services = ['land-reclamation', 'soil-enhancement', 'irrigation-development', 'modern-farming', 'food-processing', 'distribution']
const projects = ['west-minya-reclamation', 'east-owainat-farms', 'wadi-el-natrun-orchards', 'toshka-pack-house', 'north-coast-pilot', 'ismailia-export-hub']
const products = ['valencia-oranges', 'pomegranates', 'strawberries', 'tomatoes', 'mandarins', 'potatoes', 'carrots', 'green-asparagus', 'wheat']
const articles = ['jinet-unveils-new-brand', 'first-harvest-west-minya', 'water-efficiency-programme', 'jinet-organics-launch']
const jobs = ['senior-agronomist', 'irrigation-engineer', 'pack-house-supervisor', 'export-sales-executive']

for (const d of ['content-raw/pages', 'content-raw/images', 'content-raw/data', 'public/images']) mkdirSync(d, { recursive: true })

async function page(path) {
  const file = `content-raw/pages/${path.replaceAll('/', '_')}.html`
  if (existsSync(file)) {
    const cached = readFileSync(file, 'utf8')
    if (cached.includes('</html>')) return new JSDOM(cached).window.document
  }
  const response = await fetch(`${SITE}/${path}/`, { signal: AbortSignal.timeout(40_000) })
  if (!response.ok) throw new Error(`${path}: ${response.status}`)
  const html = await response.text()
  writeFileSync(file, html)
  return new JSDOM(html).window.document
}

const clean = (value) => (value ?? '').replace(/\s+/g, ' ').trim()
const text = (root, selector) => clean(root?.querySelector(selector)?.textContent)
const texts = (root, selector) => [...(root?.querySelectorAll(selector) ?? [])].map((n) => clean(n.textContent)).filter(Boolean)
const both = (en, ar) => ({ en, ar })
const imageMap = new Map()

/** Records an image and returns its short name. The largest original is downloaded later. */
function image(node, arNode) {
  if (!node) return null
  const base = node.src.split('/').pop().replace(/-\d+x\d+(?=\.\w+$)/, '')
  const name = base.replace(/^jinet-/, '').replace(/(-scaled)?\.\w+$/, '')
  const known = imageMap.get(name)
  imageMap.set(name, {
    url: node.src.replace(/-\d+x\d+(?=\.\w+$)/, ''),
    fallback: node.src,
    alt: both(clean(node.alt) || known?.alt.en || '', clean(arNode?.alt) || known?.alt.ar || ''),
  })
  return name
}
const pair = async (path) => Promise.all([page(path), page(`ar/${path}`)])
const zip = (a, b, f) => a.map((node, i) => f(node, b[i]))
const all = (root, selector) => [...root.querySelectorAll(selector)]
const gallery = (en, ar) => zip(all(en, 'main .jt-gallery img'), all(ar, 'main .jt-gallery img'), image)

async function importText() {
  const out = { services: [], projects: [], products: [], articles: [], jobs: [] }

  for (const slug of services) {
    const [en, ar] = await pair(`services/${slug}`)
    const prose = (doc) => all(doc, 'main .jt-prose')
    const titled = (selector) => zip(all(en, selector), all(ar, selector), (a, b) => ({
      title: both(text(a, 'h3'), text(b, 'h3')), text: both(text(a, 'p'), text(b, 'p')),
    }))
    const faq = (doc) => all(doc, 'main details').map((d) => ({ q: text(d, 'summary'), a: clean([...d.children].slice(1).map((c) => c.textContent).join(' ')) }))
    const faqAr = faq(ar)
    out.services.push({
      slug,
      title: both(text(en, 'main h1'), text(ar, 'main h1')),
      summary: both(text(en, 'main .jt-subtitle'), text(ar, 'main .jt-subtitle')),
      overview: both(texts(prose(en)[0], 'p'), texts(prose(ar)[0], 'p')),
      why: both(texts(prose(en)[0], 'h2 ~ p'), texts(prose(ar)[0], 'h2 ~ p')),
      steps: titled('main .jt-steps__item'),
      technologies: both(texts(en, 'main .jt-taglist li'), texts(ar, 'main .jt-taglist li')),
      benefits: titled('main .jt-benefits li'),
      faq: faq(en).map((f, i) => ({ question: both(f.q, faqAr[i]?.q ?? ''), answer: both(f.a, faqAr[i]?.a ?? '') })),
      projectSlugs: [...new Set(all(en, 'main .jt-project-card__link').map((a) => a.href.split('/').at(-2)))],
      image: image(en.querySelector('main .jt-page-hero__media img'), ar.querySelector('main .jt-page-hero__media img')),
      gallery: gallery(en, ar),
    })
  }

  for (const slug of projects) {
    const [en, ar] = await pair(`projects/${slug}`)
    const facts = (doc) => all(doc, 'main .jt-facts dl > div').map((d) => [text(d, 'dt'), text(d, 'dd')])
    const story = (doc) => texts(doc, 'main .jt-story__part .jt-lead')
    const stats = (doc) => all(doc, 'main .jt-stat').map((d) => [text(d, '.jt-stat__label'), text(d, '.jt-stat__value')])
    const compare = (doc) => all(doc, 'main [class*="compare"] img, main [class*="before"] img')
    const [sEn, sAr] = [story(en), story(ar)]
    out.projects.push({
      slug,
      title: both(text(en, 'main h1'), text(ar, 'main h1')),
      facts: both(facts(en), facts(ar)),
      stats: both(stats(en), stats(ar)),
      challenge: both(sEn[0] ?? '', sAr[0] ?? ''), solution: both(sEn[1] ?? '', sAr[1] ?? ''), result: both(sEn[2] ?? '', sAr[2] ?? ''),
      image: image(en.querySelector('main .jt-project-hero__media img'), ar.querySelector('main .jt-project-hero__media img')),
      beforeAfter: zip(compare(en), compare(ar), image),
      gallery: gallery(en, ar),
    })
  }

  for (const slug of products) {
    const [en, ar] = await pair(`products/${slug}`)
    const lists = (doc) => all(doc, 'main .jt-product-specs h2').map((h) => [clean(h.textContent), texts(h.nextElementSibling, 'li')])
    out.products.push({
      slug,
      title: both(text(en, 'main h1'), text(ar, 'main h1')),
      category: both(text(en, 'main .jt-bracket__body .jt-eyebrow'), text(ar, 'main .jt-bracket__body .jt-eyebrow')),
      summary: both(text(en, 'main .jt-subtitle'), text(ar, 'main .jt-subtitle')),
      body: both(texts(en, 'main .jt-prose p'), texts(ar, 'main .jt-prose p')),
      months: all(en, 'main .jt-season li').flatMap((li, i) => (li.classList.contains('is-on') ? [i + 1] : [])),
      lists: both(lists(en).slice(1), lists(ar).slice(1)),
      image: image(en.querySelector('main .jt-product-hero__media img'), ar.querySelector('main .jt-product-hero__media img')),
      gallery: gallery(en, ar),
    })
  }

  for (const slug of articles) {
    const [en, ar] = await pair(slug)
    const category = (doc) => clean(doc.querySelector('main .jt-meta')?.firstChild?.textContent).replace(/\s*·\s*$/, '')
    out.articles.push({
      slug,
      title: both(text(en, 'main h1'), text(ar, 'main h1')),
      category: both(category(en), category(ar)),
      date: en.querySelector('main time')?.getAttribute('datetime')?.slice(0, 10),
      summary: both(text(en, 'main .jt-subtitle'), text(ar, 'main .jt-subtitle')),
      body: both(texts(en, 'main .jt-prose p'), texts(ar, 'main .jt-prose p')),
      image: image(en.querySelector('main .jt-article__media img'), ar.querySelector('main .jt-article__media img')),
    })
  }

  for (const slug of jobs) {
    const [en, ar] = await pair(`jobs/${slug}`)
    const lists = (doc) => all(doc, 'main .jt-prose ul').map((ul) => texts(ul, 'li'))
    const meta = (doc) => [text(doc, 'main .jt-eyebrow'), ...text(doc, 'main .jt-subtitle').split(' · ')]
    out.jobs.push({
      slug, title: both(text(en, 'main h1'), text(ar, 'main h1')), meta: both(meta(en), meta(ar)),
      offer: both(lists(en)[0], lists(ar)[0]), requirements: both(lists(en)[1], lists(ar)[1]),
    })
  }

  // Pick up every other photo, for galleries and the homepage.
  for (const path of ['home', 'about-us', 'careers', 'news', 'products', 'projects', 'services']) {
    const en = await page(path)
    const ar = await page(`ar/${path}`)
    const photos = (doc) => all(doc, 'main img').filter((i) => i.src.includes('/uploads/'))
    zip(photos(en), photos(ar), image)
  }

  for (const [name, data] of Object.entries(out)) writeFileSync(`content-raw/data/${name}.json`, `${JSON.stringify(data, null, 2)}\n`)
  writeFileSync('content-raw/images.json', JSON.stringify(Object.fromEntries(imageMap), null, 2))
  console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])), 'images', imageMap.size)
}

async function importImages() {
  const list = Object.entries(JSON.parse(readFileSync('content-raw/images.json', 'utf8')))
  const manifest = {}
  const queue = [...list]
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [name, { url, fallback, alt }] = job
      const raw = `content-raw/images/${name}`
      if (!existsSync(raw)) {
        let response = await fetch(url, { signal: AbortSignal.timeout(40_000) })
        if (!response.ok) response = await fetch(fallback, { signal: AbortSignal.timeout(40_000) })
        if (!response.ok) { console.error('missing', name); continue }
        writeFileSync(raw, Buffer.from(await response.arrayBuffer()))
      }
      const info = await sharp(raw).rotate().resize({ width: 2000, withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true }).toFile(`public/images/${name}.jpg`)
      manifest[name] = { src: `/images/${name}.jpg`, width: info.width, height: info.height, alt, source: 'live', placeholder: false }
    }
  }))
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync('content-raw/data/images.json', `${JSON.stringify(sorted, null, 2)}\n`)
  console.log('images saved', Object.keys(sorted).length, 'without alt', Object.entries(sorted).filter(([, i]) => !i.alt.en || !i.alt.ar).map(([n]) => n))
}

if (what !== 'images') await importText()
if (what !== 'text') await importImages()
