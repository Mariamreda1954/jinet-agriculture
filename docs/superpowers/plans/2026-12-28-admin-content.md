# Admin screens for projects, services, products and news: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Jinet's staff add, edit, order, publish, hide and delete projects, services, products and news in the admin, and published items appear on the website.

**Architecture:** One generic content API (`api.content[kind]`, `api.admin.content[kind]`) with a sample version (browser storage) and a live version (same-origin `/api`). Public pages read on the server through a one-minute memory cache and hand the result to client views that use `useFresh`, exactly like Careers. Today's content files stay as the starting data.

**Tech Stack:** Next.js 16.5 App Router, React 19.3, TypeScript strict, next-intl, Zod 4 (import from `@/lib/zod`), react-hook-form, Vitest, Playwright, IndexedDB. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-28-admin-content-design.md`

## Global Constraints

- Work on `jinet-frontend`. Never commit on `main`; push only when asked.
- Read the matching guide in `node_modules/next/dist/docs/app/` before using a Next.js feature.
- Pages use `Api`, never `fetch`. Public text in English and Arabic; admin in English only. Arabic never italic. CSS logical properties. WCAG AA. Works from 360 px.
- Limits (characters per language): title 120; summary 300; short list text 200; crops and irrigation 200; size 60; challenge, solution, result 1,000; a paragraph or line 2,000; 30 lines per list. Year 1980 to 2100. Photos: up to 6 more for projects, 3 for services and products.
- Uploads: JPEG, PNG or WebP, at most 15 MB, at least 1,200 px wide, shrunk to at most 2,000 px on the longest side.
- Unconfirmed facts and drafts never reach a live site's public answers. The six projects start as drafts; everything else starts published.
- Today's pages keep their wording, order, photos and addresses.
- Each task ends with lint, typecheck, unit tests, its browser tests, and a commit.

## Review Focus

- An older browser store without the new content: careers added in the demo are kept (Task 1).
- Storage full in the demo: the form reports it and the typed text stays (Task 1, Task 4).
- An English title that gives no address (only symbols) or one already taken (Task 1).
- The backend stops after it has answered once, or was never up: pages open, last content or "Try again" (Task 2).
- An item hidden or deleted while a visitor or another project still points to it (Tasks 1, 6, 7).

---

### Task 1: Content types, rules, starting data and the demo version

**Files:** Create `src/lib/api/content.ts` (types), `src/lib/api/contentSchemas.ts`, `src/lib/api/contentSeed.ts`, `src/lib/api/sampleContent.ts`, `src/content/governorates.ts`, tests beside them, `openapi/start-data.json` (written by a test). Modify `src/lib/api/{types,sample,seed,index}.ts`, `messages/*.json`.

**Produces**

```ts
export const kinds = ['projects', 'services', 'products', 'news'] as const
export type Kind = (typeof kinds)[number]
export type State = 'draft' | 'published'
export type SitePhoto = { src: string; width: number; height: number; alt: L }
export type Block = { title: L; text: L }
export type ServiceQuestion = { question: L; answer: L; verified: boolean }
type Base = { title: L; state: State; photo: SitePhoto }
export type NewsInput = Base & { category: NewsCategory; date: Fact<string>; summary: L; body: LList }
export type ProductInput = Base & { category: ProductCategory; summary: L; body: LList; months: number[]; varieties?: LList; packaging?: LList; markets?: Fact<LList>; photos: SitePhoto[] }
export type ServiceInput = Base & { listTitle?: L; listText: L; summary: L; overview: LList; why?: LList; technologies?: LList; steps: Block[]; benefits: Block[]; questions: ServiceQuestion[]; photos: SitePhoto[] }
export type ProjectInput = Base & { governorate: Governorate; progress: ProjectStatus; serviceIds: string[]; crops?: L; irrigation?: L; area?: Fact<L>; year?: Fact<number>; jobsCreated?: Fact<number>; challenge: L; solution: L; result: L; photos: SitePhoto[]; beforeAfter?: { before: SitePhoto; after: SitePhoto } }
export type Inputs = { projects: ProjectInput; services: ServiceInput; products: ProductInput; news: NewsInput }
type Saved = { id: string; slug: string }
export type Items = { projects: ProjectInput & Saved & { services: { slug: string; title: L }[] }; services: ServiceInput & Saved; products: ProductInput & Saved; news: Omit<NewsInput, 'date'> & { date?: Fact<string> } & Saved }
export type PublicContent<K extends Kind> = { list(): Promise<Items[K][]>; get(slug: string): Promise<Items[K]> }
export type AdminContent<K extends Kind> = { list(q: { page: number; search?: string }): Promise<Page<Items[K]>>; get(id): Promise<Items[K]>; create(input): Promise<Items[K]>; update(id, input): Promise<Items[K]>; remove(id): Promise<void>; order(ids: string[]): Promise<void> }
// Api gains: content: { [K in Kind]: PublicContent<K> }; admin.content: { [K in Kind]: AdminContent<K> }; admin.photos: { upload(photo: Blob, size: { width: number; height: number }): Promise<{ src: string; width: number; height: number }> }
export const inputSchemas: { [K in Kind]: z.ZodType<Inputs[K]> }       // what the backend repeats
export const formSchemas: { [K in Kind]: z.ZodType<Inputs[K], FormValues[K]> } // text boxes to lists, empty to undefined
export const makeSlug = (title: string, taken: string[], fallback: string) => string
```

- `ApiErrorCode` gains `storage`: "Your browser has no room left for this. Use a smaller photo or remove an item." New field errors: `errors.sameLines`, `errors.bothLanguages`, `errors.photoRequired`, `errors.number`, `errors.tooMany`.
- A demo photo's `src` is `demo-photo:<id>`; its file is kept by a `PhotoStore { put(id, blob); get(id) }` passed to `createSampleApi`.
- Seed: `id` = today's slug; `listTitle`/`listText` from `chain`; ordinary questions `verified: true`, claims `false`; photos are the ones shown today (services: gallery without the main photo, first 3; products: first 3; projects: first is main, rest are more photos).

- [ ] Write `contentSeed.test.ts`: 6 draft projects, 6 published services, 9 products, 4 news; every seed item passes its `inputSchemas` rule; land-reclamation has `listTitle.en` "Land reclamation"; `openapi/start-data.json` equals the seed (`toMatchFileSnapshot`).
- [ ] Write `contentSchemas.test.ts`: each limit above; different line counts give `errors.sameLines` on `ar`; an optional pair with one side gives `errors.bothLanguages`; empty optional parts become `undefined`; one photo without the other of before/after fails; form values round-trip through `toValues` for every seed item.
- [ ] Write `sampleContent.test.ts`: drafts absent from `content`, unknown slug `not_found`; admin refuses without login; create goes last, news goes by date; slug from title, `-2` when taken, fallback for `"!!!"`, unchanged after a new title; `order` keeps new order and refuses an incomplete list with `validation`; `remove` of a service clears it from projects; project `services` lists only published ones in public; a store holding only careers keeps them and gains content; a full storage rejects with `storage` and the earlier data stays.
- [ ] Run them: FAIL (modules missing). Implement. Run: PASS. Commit.

### Task 2: Contract, live version, forwarding, server reading, test backend

**Files:** Modify `openapi/jinet.yaml`, `src/lib/api/{live,server}.ts`, `src/lib/proxy.ts`, `src/app/api/[...]/route.ts`, `playwright.config.ts`. Create `src/lib/api/lastGood.ts`, `tests/backend.mjs`.

**Produces**

```ts
export function getServerContent(): { list<K extends Kind>(kind: K): Promise<Items[K][] | null>; get<K extends Kind>(kind: K, slug: string): Promise<Items[K] | null | undefined> } // null list / undefined item: no answer; null item: no such item
export function lastGood<T>(load: () => Promise<T>, options: { fresh: number; patience: number }): () => Promise<T>
```

- Cache: fresh for 60 s, then asks again, waits at most 2 s and otherwise shows the last answer. A failed attempt is not repeated for 10 s. "Not found" is an answer and replaces an older one. At most 500 addresses are remembered. In live mode the readers call `connection()` first, so a build never needs the backend.
- Forwarding: spec section 6 exactly. `DELETE` for the four kinds only. `GET /photos/{id}` passes `image/jpeg|png|webp` with `cache-control: public, max-age=31536000, immutable`, and refuses any other type.
- `tests/backend.mjs` serves the public part of the contract from `openapi/start-data.json` on port + 2, without drafts and unconfirmed facts, and 503 for the rest.

- [ ] Tests: `live.test.ts` rows for every new request; `proxy.test.ts` for allowed and refused routes (`DELETE /admin/careers/c1` stays 404) and photo answers (an `text/html` "photo" gives 502); `lastGood.test.ts` with fake timers for each cache rule; `server.test.ts` for both modes. FAIL, implement, PASS. `npm run api:lint && npm run api:types`. Commit.

### Task 3: Photos

**Files:** Create `src/lib/photos/{prepare,demoStore}.ts`, `src/components/ui/DemoPhoto.tsx`, `src/features/admin/content/{PhotoField,PhotoPicker}.tsx`. Modify `Photo.tsx` (accepts `photo: SitePhoto` or `name`), `src/lib/seo.ts` (`image?: ImageName | SitePhoto`).

**Produces**

```ts
export const fit = (width: number, height: number, max = 2000) => { width: number; height: number }
export async function preparePhoto(file: File): Promise<{ blob: Blob; width: number; height: number }> // throws PhotoError('type' | 'size' | 'small' | 'unreadable')
export function PhotoPicker({ onChoose, onClose }: { onChoose: (photo: SitePhoto) => void; onClose: () => void })
export function PhotoField({ label, required, error, value, onChange }) ; export function PhotosField({ label, max, value, onChange })
```

- [ ] Tests: `fit(4000, 3000)` is 2000 × 1500, small ones unchanged; wrong type and over 15 MB are refused before reading; picker requires both descriptions for an upload. Browser proof comes with Task 4. Commit.

### Task 4: News, from form to website

**Files:** Create `src/features/admin/EditorForm.tsx` (draft, leaving, errors; `CareerForm` uses it too), `src/features/admin/content/{ContentTable,ContentEditor,parts,NewsFields}.tsx`, `src/app/admin/(panel)/news/{page,new/page,[id]/page}.tsx`, `src/features/news/{NewsList,ArticleView}.tsx`, `src/components/ui/Fact.tsx`, `tests/e2e/admin-content.spec.ts`. Modify the news pages, `AdminShell`, `sitemap.ts`, `structuredData.ts`. Delete `sortArticles`.

- `Fact` shows a confirmed value, an unconfirmed one with "To confirm" only when `isSample`.
- `parts.tsx`: `Pair` (text, long text or lines), `FactTick`, `Rows` (Add, Remove, Move), used by all four kinds.
- `ContentTable`: Photo, Title, one column per kind, State, Order, Change. Moving keeps focus on the moved row and announces "… is now 2 of 6."

- [ ] Browser tests: add an article with an uploaded photo; it is not on the website; publish; it is first under News in both languages with its photo; hide; its page says not found; delete asks and names it; unconfirmed date shows "To confirm"; missing Arabic is explained; draft kept after Back; axe clean; fits 360 px. Against production: today's four articles, no dates, unknown address 404.
- [ ] FAIL, implement, PASS; existing careers, pages, seo and catalogue tests pass. Commit.

### Task 5: Products

**Files:** `ProductFields.tsx`, admin pages, `src/features/products/{ProductList,ProductView}.tsx`; modify product pages, contact page and `ContactForm.tsx`.

- [ ] Browser tests: add and publish a product without varieties, packaging or markets: those headings are absent; months read in words; "Request a quote" fills in its name; moving it up changes the website's order; a category filter includes it. FAIL, implement, PASS. Commit.

### Task 6: Services

**Files:** `ServiceFields.tsx`, admin pages, `src/features/services/{ServiceView,useServices}.ts(x)`; modify `ServiceList`, `Header`, home, services and projects pages, layout.

- [ ] Browser tests: a seventh published service is in the menu, the home list and the Projects strip, and the heading reads "Our services" / "خدماتنا"; an unticked question is marked in the demo; optional parts leave no heading; deleting it brings "Six services, one chain" back; with no service answer the menu entry is a plain link. FAIL, implement, PASS. Commit.

### Task 7: Projects

**Files:** `ProjectFields.tsx`, admin pages, `src/features/projects/{ProjectList,ProjectView}.tsx`, `src/app/[locale]/projects/[slug]/page.tsx`; modify projects page, `movedPages.ts`, `messages`.

- [ ] Browser tests: "Details to come" while all are drafts; after publishing West Minya its card and page appear in both languages, with facts marked "To confirm", before and after photos, and links to its services; deleting a linked service removes the link and the project can still be edited; axe clean in light and dark; fits 360 px; production answers 404 for the draft. FAIL, implement, PASS. Commit.

### Task 8: Handover and final checks

- [ ] Update `docs/handover.md` and `README.md`: editing now happens in the admin, `openapi/start-data.json`, the memory cache, photos. Remove the statements this replaces.
- [ ] Check that a live build's browser files do not contain the starting content.
- [ ] Full run in Chrome, Safari and iPhone; the main tests in Firefox, Edge and Android; sizes 360 to 2560 for the new pages. Fresh whole-branch review, one fix pass, suite green. Commit.
