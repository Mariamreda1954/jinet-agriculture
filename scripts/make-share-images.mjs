// Draws public/share-en.png and share-ar.png, the pictures shown when a page is shared. Run: node scripts/make-share-images.mjs
import sharp from 'sharp'
import { logoPaths } from '../src/brand/logoPaths.ts'

for (const [locale, name] of [['en', 'fullEn'], ['ar', 'fullAr']]) {
  const { viewBox, d } = logoPaths[name]
  const [, , w, h] = viewBox.split(/\s+/).map(Number)
  const scale = Math.min(560 / w, 300 / h)
  const box = { width: w * scale, height: h * scale }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#215834"/>
    <g fill="none" stroke="#E1E92F" stroke-width="12"><path d="M90 86h56v458h-56"/><path d="M1110 86h-56v458h56"/></g>
    <svg x="${600 - box.width / 2}" y="${315 - box.height / 2}" width="${box.width}" height="${box.height}" viewBox="${viewBox}"><path d="${d}" fill="#E1E92F"/></svg>
  </svg>`
  await sharp(Buffer.from(svg)).png({ palette: true }).toFile(`public/share-${locale}.png`)
}
