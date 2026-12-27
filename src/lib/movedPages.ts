/** Addresses of the old site that changed. The rest (/services/..., /products/...) only gain their language. */
const moved: { from: string; to: string; permanent: boolean }[] = [
  { from: '/about-us', to: '/about', permanent: true },
  { from: '/privacy-policy', to: '/privacy', permanent: true },
  { from: '/terms-of-use', to: '/terms', permanent: true },
  { from: '/cookie-policy', to: '/cookies', permanent: true },
  { from: '/jobs/:slug', to: '/careers', permanent: true },
  ...['jinet-unveils-new-brand', 'first-harvest-west-minya', 'water-efficiency-programme', 'jinet-organics-launch'].map((slug) => ({ from: `/${slug}`, to: `/news/${slug}`, permanent: true })),
  // Single project pages may return once Jinet confirms their facts, so browsers must not remember these.
  { from: '/projects/:slug', to: '/projects', permanent: false },
]

export const movedPages = moved.flatMap(({ from, to, permanent }) => [
  { source: from, destination: `/en${to}`, permanent },
  { source: `/:locale(en|ar)${from}`, destination: `/:locale${to}`, permanent },
])
