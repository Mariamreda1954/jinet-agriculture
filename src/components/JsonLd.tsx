import { jsonLd } from '@/lib/seo'

/** Facts for search engines. Nothing here is visible on the page. */
export const JsonLd = ({ data }: { data: Record<string, unknown> }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
