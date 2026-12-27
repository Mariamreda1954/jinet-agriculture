'use client'

/** The same words as "crash" in messages/. Importing those files would add every translation to every page. */
const texts = [
  { lang: 'en', dir: 'ltr', title: 'Something went wrong.', text: 'This page could not be shown. Please try again in a moment.', again: 'Try again' },
  { lang: 'ar', dir: 'rtl', title: 'حدث خطأ ما.', text: 'تعذّر عرض هذه الصفحة. يرجى المحاولة مرة أخرى بعد قليل.', again: 'حاول مرة أخرى' },
]

/** The last resort, when even the page frame breaks. It can rely on nothing else, not even the styles or the language. */
export default function CrashedSite({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeContent: 'center', gap: 40, padding: 28, background: '#215834', color: '#D0CDCA', font: '1.1rem/1.6 sans-serif' }}>
        <title>{texts[0]!.title}</title>
        {texts.map(({ lang, dir, title, text, again }) => (
          <section key={lang} lang={lang} dir={dir}>
            <h1 style={{ margin: 0, color: '#E1E92F' }}>{title}</h1>
            <p>{text}</p>
            <button type="button" onClick={() => retry()} style={{ padding: '12px 20px', border: 0, background: '#E1E92F', color: '#215834', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}>{again}</button>
          </section>
        ))}
      </body>
    </html>
  )
}
