# Jinet Front End Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Jinet's bilingual public website and careers admin as a front end that runs on sample data and is ready to connect to a separate backend.

**Architecture:** One Next.js App Router project. Public pages render on the server from typed content files; careers, forms and admin use one `Api` interface with a sample version (browser storage) and a live version (through a same-domain `/api` proxy). An OpenAPI file is the contract with the backend.

**Tech Stack:** Next.js, React, TypeScript (strict), Tailwind CSS, next-intl, Zod, React Hook Form, Vitest with Testing Library, Playwright with axe, MSW. Use the latest stable versions at install and commit the lockfile.

**Spec:** `docs/superpowers/specs/2026-12-26-jinet-frontend-design.md`. Read it with this plan; section numbers below refer to it.

## Global Constraints

- Project root is `C:\projects\jinet`. Node 24.
- Colours: green `#215834`, lime `#E1E92F`, greige `#D0CDCA`, brown `#684233`, black, white. Secondary colours (section 4) only in fruit shapes and small accents.
- No white text on lime. All text meets WCAG AA contrast.
- English headlines are italic. Arabic is never italic.
- Square corners. No gradients or drop shadows. Reduced motion is respected.
- Every public string exists in English and Arabic. Admin is English only.
- Use CSS logical properties (`ms-`, `pe-`, `start-`), never left/right, except inside the bracket SVG.
- Pages never call `fetch` directly; they use `Api`.
- No delete anywhere in admin.
- Any available image may be used for now. Each has a `placeholder` flag.
- Tests come before the code they cover. Each task ends with lint, type-check and its tests passing, then a commit.
- Do not publish or deploy anything. Previews are local.

## Review Focus

1. **Double-clicking Send** creates one submission, not two (Task 10, Task 11).
2. **Arabic visitors typing email, phone or links** get left-to-right fields, and Arabic digits in phone numbers are accepted (Task 5, Task 10).
3. **Awkward CV files:** `CV.PDF` is accepted; an empty file or one over 5 MB is rejected with a clear message (Task 5, Task 11).
4. **A job closes while someone is applying:** they see that it closed and keep everything they typed (Task 11).
5. **The admin session expires while saving a career:** the draft survives login and is offered back (Task 14).

## File Structure

```
src/
  app/[locale]/...          public pages
  app/admin/...             admin pages
  app/api/[...path]/route.ts  proxy to the backend
  app/globals.css           brand tokens
  brand/                    Brackets, Logo, FruitShape
  components/ui/            buttons, fields, table, dialog, notices
  components/layout/        header, footer, page hero
  features/careers|contact|admin|projects|products/
  content/                  typed bilingual content, images, facts
  lib/api/                  Api interface, schemas, sample, live
  lib/env.ts, lib/facts.ts, lib/seo.ts
  i18n/, messages/en.json, messages/ar.json
openapi/jinet.yaml
scripts/import-assets.mjs
tests/e2e/                  Playwright; unit tests sit beside their files
```

## Shared Types

Defined in the task named; every later task uses these exact names.

```ts
// src/content/types.ts (Task 4)
type Locale = 'en' | 'ar'
type L = { en: string; ar: string }
type LList = { en: string[]; ar: string[] }
type Fact<T> = { value: T; verified: boolean }
type SiteImage = { src: string; width: number; height: number; alt: L;
  source: 'live' | 'zip' | 'html'; placeholder: boolean }

// src/lib/api/types.ts (Task 5)
type CareerType = 'full_time' | 'part_time'
type CareerStatus = 'open' | 'closed'
type Section = { id: string; nameEn: string; nameAr: string }
type Location = Section
type CareerInput = {
  titleEn: string; titleAr: string
  skillsEn: string[]; skillsAr: string[]
  qualificationsEn: string[]; qualificationsAr: string[]
  responsibilitiesEn: string[]; responsibilitiesAr: string[]
  type: CareerType; sectionId: string; locationId: string; status: CareerStatus }
type Career = CareerInput & { id: string; createdAt: string; section: Section; location: Location }
type ApplicationInput = { careerId: string | null; position?: string; fullName: string
  email: string; phone?: string; linkedinUrl?: string; coverNote?: string; consent: true; cv: File }
type Application = Omit<ApplicationInput, 'cv'> &
  { id: string; careerTitle: string; cvFileName: string; appliedAt: string }
type Page<T> = { items: T[]; total: number; page: number; pageSize: number }
type ApiErrorCode = 'validation' | 'unauthorized' | 'not_found' | 'career_closed' | 'network' | 'server'
class ApiError extends Error { code: ApiErrorCode; fields: Record<string, string> }

interface Api {
  auth: { login(email: string, password: string): Promise<{ email: string }>
          logout(): Promise<void>; me(): Promise<{ email: string }> }
  careers: { list(): Promise<Career[]>; get(id: string): Promise<Career> }
  applications: { submit(input: ApplicationInput): Promise<void> }
  enquiries: { submit(input: EnquiryInput): Promise<void> }
  newsletter: { subscribe(email: string): Promise<void> }
  admin: {
    careers: { list(q: { page: number; search?: string }): Promise<Page<Career>>
               get(id: string): Promise<Career>
               create(i: CareerInput): Promise<Career>
               update(id: string, i: CareerInput): Promise<Career> }
    applications: { list(q: { page: number; search?: string; careerId?: string }): Promise<Page<Application>>
                    get(id: string): Promise<Application>; downloadCv(id: string): Promise<Blob> }
    sections: { list(q: { page: number }): Promise<Page<Section>>
                create(i: Omit<Section, 'id'>): Promise<Section>
                update(id: string, i: Omit<Section, 'id'>): Promise<Section> }
    locations: /* same shape as sections */ }
}
```

`EnquiryInput` is a union on `type`. All have required `fullName`, `email`, `consent`, and optional `phone`:

| `type` | Extra required | Extra optional |
|---|---|---|
| `general` | `subject`, `message` | |
| `partnership` | `company`, `country`, `interest`, `message` | |
| `supplier` | `company`, `category`, `message` | `website` |
| `quote` | `company`, `country`, `product` | `quantity`, `message` |

---

## Part A: Foundations

### Task 1: Project, languages and safety switch

**Files:** Create the Next.js project at the root (keep `docs/`), `src/lib/env.ts`, `src/lib/env.test.ts`, `src/i18n/*`, `messages/en.json`, `messages/ar.json`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `.env.example`, `playwright.config.ts`, `tests/e2e/locale.spec.ts`

**Interfaces:**
- Produces: `readEnv(source): { mode: 'sample' | 'live'; siteEnv: 'preview' | 'production'; siteUrl: string; backendUrl?: string }`
- Environment names: `NEXT_PUBLIC_DATA_MODE` (default `sample`), `SITE_ENV` (default `preview`), `SITE_URL`, `BACKEND_URL`
- Produces: scripts `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`

- [ ] **Step 1:** Run `git init`, ignore `docs/sources/redesign.zip` (97 MB) in Git, scaffold Next.js with TypeScript, Tailwind, ESLint, App Router and `src/`, then add the test tools. If the scaffolder refuses a non-empty folder, scaffold in a temporary folder and move the files in.
- [ ] **Step 2:** Write failing tests in `env.test.ts`:
  - `readEnv({ SITE_ENV: 'production', NEXT_PUBLIC_DATA_MODE: 'sample' })` throws `/sample data/i`
  - production and live without `BACKEND_URL` throws `/BACKEND_URL/`
  - `readEnv({})` returns `sample` and `preview`
- [ ] **Step 3:** Run `npm test`. Expected: FAIL. Implement `readEnv`, call it from `next.config.ts` so a bad build stops, and re-run. Expected: PASS.
- [ ] **Step 4:** Write failing `locale.spec.ts`: `/` redirects to `/en`; `/ar` has `<html lang="ar" dir="rtl">`; `/en` has `dir="ltr"`; an unknown path returns 404.
- [ ] **Step 5:** Configure next-intl with locales `en`, `ar`, default `en`, prefix always, browser detection off. Exclude `/admin` and `/api` from its routing. Run `npm run test:e2e`. Expected: PASS.
- [ ] **Step 6:** Commit: `set up bilingual Next.js project`.

### Task 2: Brand system

**Files:** Create `src/brand/Brackets.tsx`, `Logo.tsx`, `FruitShape.tsx`, their tests, `src/brand/fonts.ts`, `src/app/[locale]/styleguide/page.tsx`; modify `src/app/globals.css`

**Interfaces:**
- Produces: `<Brackets tone="lime|green|brown|greige|black" className>{children}</Brackets>`
- Produces: `<Logo locale tone="black|white|lime|green|brown|greige" variant="full|wordmark|icon" />`
- Produces: `<FruitShape kind="tomato|cranberry|orange|cucumber|pea|carrot" />`, decorative (`aria-hidden`)
- Produces: Tailwind colours `green lime greige brown` and accents; font variables `--font-headline --font-subtitle --font-body --font-arabic`

- [ ] **Step 1:** Write failing tests:
  - `Logo` has the accessible name `Jinet Agriculture Corporation` in English and `جينيت – مؤسسة زراعية` in Arabic
  - `FruitShape` is hidden from screen readers
  - `Brackets` renders children between two hidden SVG stems
- [ ] **Step 2:** Implement tokens and self-hosted fonts from section 4. An `[lang=ar]` rule sets the Arabic font and `font-style: normal` on everything.
- [ ] **Step 3:** Implement `Brackets`. Each side has three parts: a fixed square top arm, a stretching stem and a fixed curved foot. On the left bracket the arm and foot both point left. The right one mirrors it. Compare with manual pages 33 to 36.
- [ ] **Step 4:** Take both logo SVGs from the live site headers (`/` and `/ar/`). Draw fruit shapes from manual page 30.
- [ ] **Step 5:** Build the styleguide page, which returns 404 in production, showing every colour, type style, bracket tone, logo and shape. Take English and Arabic screenshots and compare them with the manual.
- [ ] **Step 6:** Run `npm test`. Expected: PASS. Commit: `add Jinet brand system`.

### Task 3: Shared components, header and footer

**Files:** Create `src/components/ui/{Button,Field,Select,FileField,Checkbox,Dialog,DataTable,Pagination,Notice,EmptyState,FilterBar}.tsx`, `src/components/layout/{Header,Footer,LanguageSwitch,PageHero,CtaBand}.tsx`, tests, `tests/e2e/navigation.spec.ts`

**Interfaces:**
- Produces: `<Field label name error hint dir />`, with the error linked through `aria-describedby`
- Produces: `<DataTable columns rows state="loading|error|ready" onRetry emptyText />`
- Produces: `<PageHero title intro image? crumbs />`, `<CtaBand title text href label />`
- Produces: `<FilterBar filters />`, which keeps its choices in the URL query

- [ ] **Step 1:** Write failing unit tests: `Field` links its error; `DataTable` shows loading, error with retry, and empty states; `Dialog` traps focus and returns it on close.
- [ ] **Step 2:** Write failing `navigation.spec.ts`: switching language on `/en/services?x=1` goes to `/ar/services?x=1`; at 360 px the menu opens, closes with Escape and causes no sideways scroll; "Skip to content" works.
- [ ] **Step 3:** Implement. Menu order: Home, About (Sustainability, News, Careers), Services, Projects, Products, language, Get in Touch. The footer has contact details from the live site and a newsletter form placeholder wired in Task 10.
- [ ] **Step 4:** Run both test commands. Expected: PASS. Commit: `add shared components and site layout`.

### Task 4: Content, images and unconfirmed facts

**Files:** Create `scripts/import-assets.mjs`, `src/content/{types,company,services,projects,products,news,legal,images}.ts`, `src/content/content.test.ts`, `src/lib/facts.ts`, `src/lib/facts.test.ts`, `src/components/ui/FactValue.tsx`

**Interfaces:**
- Produces: `visibleFact<T>(fact: Fact<T>, siteEnv): { value: T; needsConfirming: boolean } | null`
- Produces: `<FactValue fact>{(value) => ReactNode}</FactValue>`, which adds a "To confirm" label in preview
- Produces: arrays `services` (6), `projects` (6), `products` (9), `articles` (4), object `company`, record `images`
- Slugs match the live site, for example `land-reclamation`, `west-minya-reclamation`, `valencia-oranges`
- `Project` has facts `area`, `year`, `jobsCreated`, plus `serviceSlugs`, `governorate`, `status`, `challenge`, `solution`, `result`, `images`
- `Product` has `category`, `months: number[]`, `varieties`, `packaging`, and fact `markets`
- `Article` has fact `date`

- [ ] **Step 1:** Write failing tests:
  - `visibleFact({ value: 1, verified: false }, 'production')` is `null`; in preview it returns `needsConfirming: true`
  - counts are 6 services, 6 projects, 9 products, 4 articles
  - every `L` and `LList` value is non-empty in both languages, and lists have equal lengths
  - every slug and image reference resolves, and every image file exists
- [ ] **Step 2:** Write the import script. It downloads the live site's full-size photos and saves each page's English and Arabic text to an ignored `content-raw/` folder. It can also extract chosen zip images. Photos are resized to at most 2000 px wide.
- [ ] **Step 3:** Run it, then write the content files. Prefer live-site photos and use zip images to fill gaps. Mark zip images `placeholder: true`. Mark every fact in section 10 `verified: false`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Commit: `add bilingual content and images`.

### Task 5: Data contract and sample data

**Files:** Create `src/lib/api/{types,schemas,sample,seed,index}.ts`, `schemas.test.ts`, `sample.test.ts`, `openapi/jinet.yaml`, `public/sample/cv.pdf`, `src/components/ui/DemoNotice.tsx`

**Interfaces:**
- Consumes: `readEnv`
- Produces: the shared API types; `getApi(): Api` for the browser; `getServerCareers(): { list(): Promise<Career[]>; get(id): Promise<Career | null> }` for server pages
- Produces: Zod schemas `applicationSchema`, `enquirySchema`, `careerSchema`, `nameSchema`. Error messages are translation keys such as `errors.cvTooLarge`
- Sample login: `admin@jinet.test` / `jinet-demo`

- [ ] **Step 1:** Write failing schema tests:
  - CV: `CV.PDF`, `.doc` and `.docx` pass; `.exe` gives `errors.cvType`; 0 bytes gives `errors.cvEmpty`; 5 MB passes; one byte more gives `errors.cvTooLarge`
  - phone `٠١٠٠٠٠٠٠٠٠٠` becomes `01000000000`
  - `linkedin.com/in/x` becomes `https://linkedin.com/in/x`; `javascript:alert(1)` fails
  - `careerId: null` without `position` fails; missing consent fails
  - a career with a blank `titleAr`, or skills with only blank lines, fails
- [ ] **Step 2:** Write failing sample tests:
  - `careers.list()` excludes closed careers; `careers.get` on a closed one returns it with `status: 'closed'`
  - applying to a closed career rejects with `career_closed`
  - admin calls without login reject with `unauthorized`
  - `admin.applications.list({ page: 3 })` over 45 seeded rows returns 5 items, `total: 45`, `pageSize: 20`
  - corrupt or unavailable browser storage falls back to seed data without crashing
- [ ] **Step 3:** Implement. Seed the four live jobs in both languages, with sample skills and responsibilities, and 45 clearly fictional candidates using `example.com` addresses. Keep the CV name only; `downloadCv` returns `public/sample/cv.pdf`.
- [ ] **Step 4:** Write `openapi/jinet.yaml` for every request in section 9. Run a linter on it. Expected: no errors.
- [ ] **Step 5:** Run `npm test`. Expected: PASS. Commit: `add data contract and sample mode`.

### Task 6: Live data version and proxy

**Files:** Create `src/lib/api/live.ts`, `live.test.ts`, `src/app/api/[...path]/route.ts`, `src/lib/proxy.ts`, `proxy.test.ts`; modify `src/lib/api/index.ts`

**Interfaces:**
- Consumes: `Api`, `ApiError`, the OpenAPI file
- Produces: `createLiveApi(baseUrl = '/api'): Api`; `forward(request, { backendUrl, siteUrl }): Promise<Response>`

- [ ] **Step 1:** Write failing `live.test.ts` against MSW: each method uses the path and verb in section 9; 401 becomes `unauthorized`; 422 keeps `fields`; a dropped connection becomes `network`; an application is sent as form data including `cv`.
- [ ] **Step 2:** Write failing `proxy.test.ts`:
  - a `POST` whose `Origin` differs from the site is refused with 403
  - a change request without header `X-Requested-With: jinet-web` is refused with 403
  - a path outside the contract returns 404
  - cookies pass both ways; an upload over 6 MB returns 413
  - `BACKEND_URL` never appears in a response or error
- [ ] **Step 3:** Implement both. In sample mode the proxy returns 404 for everything.
- [ ] **Step 4:** Check that `live.ts` types agree with types generated from the OpenAPI file. Run `npm test && npm run typecheck`. Expected: PASS. Commit: `add live data client and secure proxy`.

---

## Part B: Public website

### Task 7: Homepage, then client approval

**Files:** Create `src/app/[locale]/page.tsx`, `src/features/home/*.tsx` (one file per section), `tests/e2e/home.spec.ts`

**Interfaces:** Consumes brand, layout, `images`, `company`, `services`, `projects`, `products`, `articles`, `FactValue`

- [ ] **Step 1:** Write failing `home.spec.ts` for both languages: one `h1`; the ten sections of section 6 in order; six service links; no axe violations; no sideways scroll at 360 px; in a production-style render with nothing verified, the figures strip is absent and no "To confirm" text appears.
- [ ] **Step 2:** Implement the sections in order. Use the zip homepage for layout and the manual for colour, italics and brackets.
- [ ] **Step 3:** Run the tests. Expected: PASS. Take English and Arabic screenshots at 360, 768 and 1440 px, and fix visual problems.
- [ ] **Step 4:** Commit: `build homepage`.
- [ ] **Step 5: STOP. Ask the client to approve the homepage** in both languages, on desktop and mobile. Tasks 12 to 15 may continue; Tasks 8 to 11 wait.

### Task 8: About, sustainability, legal and error pages

**Files:** Create `src/app/[locale]/{about,sustainability,privacy,terms,cookies}/page.tsx`, `not-found.tsx`, `error.tsx`, `tests/e2e/company.spec.ts`

- [ ] **Step 1:** Write failing tests in both languages: each page returns 200 with one `h1`; `/about` has anchors `overview`, `hassan-allam`, `vision`; certifications and milestones disappear when unverified in production; an unknown page shows a home link.
- [ ] **Step 2:** Implement, run the tests (expected: PASS) and commit: `add company and legal pages`.

### Task 9: Services, projects, products and news

**Files:** Create list and `[slug]` pages under `src/app/[locale]/{services,projects,products,news}/`, `src/features/projects/{EgyptMap,filterProjects,BeforeAfter}`, `src/features/products/SeasonCalendar.tsx`, tests, `tests/e2e/catalogue.spec.ts`

**Interfaces:**
- Produces: `filterProjects(projects, { service?, governorate?, status?, year? }, siteEnv): Project[]`
- Quote links go to `/contact?form=quote&product=<slug>`

- [ ] **Step 1:** Write failing unit tests: filters combine; the year filter is ignored when years are hidden; articles sort newest first, or keep file order when dates are hidden.
- [ ] **Step 2:** Write failing end-to-end tests: every slug opens in both languages; a map pin filters the list and is usable by keyboard; filters survive reload; no results shows a reset button; before/after works with a keyboard and only appears with two photos; the season calendar says "available" or "not available" in text, not colour alone.
- [ ] **Step 3:** Implement with statically generated detail pages. The map is a simple SVG of Egypt with six pins, plus the same choices as a list.
- [ ] **Step 4:** Run the tests. Expected: PASS. Commit: `add services, projects, products and news`.

### Task 10: Contact and newsletter forms

**Files:** Create `src/app/[locale]/contact/page.tsx`, `src/features/contact/{ContactForms,EnquiryForm,NewsletterForm}.tsx`, `src/lib/useSubmit.ts`, tests, `tests/e2e/contact.spec.ts`; modify `Footer.tsx`

**Interfaces:**
- Produces: `useSubmit<T>(send: (input: T) => Promise<void>): { submit; status: 'idle' | 'sending' | 'sent' | 'error'; error?: ApiError }`, which ignores calls while sending

- [ ] **Step 1:** Write failing tests:
  - calling `submit` twice at once sends once
  - a failed send keeps every value and shows an error
  - errors appear in Arabic on `/ar`, and focus moves to the first one
  - email, phone and link fields have `dir="ltr"` on `/ar`
  - `?form=quote&product=tomatoes` opens the quote form with tomatoes chosen
  - sample mode shows "Demo: nothing is sent", and the success text says it was a demo
- [ ] **Step 2:** Implement the four forms from the `EnquiryInput` table, with the live site's choices, and the newsletter form.
- [ ] **Step 3:** Run the tests. Expected: PASS. Commit: `add contact and newsletter forms`.

### Task 11: Public careers

**Files:** Create `src/app/[locale]/careers/page.tsx`, `careers/[id]/page.tsx`, `src/features/careers/{CareerList,CareerDetail,ApplicationForm}.tsx`, tests, `tests/e2e/careers.spec.ts`

**Interfaces:** Consumes `getServerCareers`, `getApi`, `useSubmit`, `applicationSchema`. The server supplies the first data; in sample mode the client re-reads browser storage so admin changes show up.

- [ ] **Step 1:** Write failing tests:
  - section and location filters come only from open careers
  - a job shows responsibilities, skills and qualifications in the page language
  - a closed job explains that it is closed and has no form; an unknown job shows not found
  - a general application requires a position
  - an empty or oversized CV shows its own message; `CV.PDF` is accepted
  - double-clicking Send creates one application
  - a job that closes during the application shows a message, and all typed values remain
- [ ] **Step 2:** Implement, run the tests (expected: PASS) and commit: `add careers and applications`.

---

## Part C: Admin

### Task 12: Login and admin layout

**Files:** Create `src/app/admin/{layout,page}.tsx`, `src/app/admin/login/page.tsx`, `src/features/admin/{AdminGuard,AdminShell,LoginForm}.tsx`, tests, `tests/e2e/admin-login.spec.ts`

**Interfaces:**
- Produces: `<AdminGuard>`, which calls `auth.me()` and sends signed-out users to `/admin/login?next=<path>`
- Produces: `safeNext(value: string | null): string`, which returns only paths under `/admin/`, otherwise `/admin/careers`

- [ ] **Step 1:** Write failing tests: wrong details show one general message; correct details open careers; logout blocks return; `safeNext('https://evil.test')` and `safeNext('//evil.test')` return `/admin/careers`; admin pages carry `noindex`.
- [ ] **Step 2:** Implement. The login page shows the sample details only in sample mode. The shell links to Careers, Candidates, Sections, Locations and Log out. The guard is for convenience; the backend enforces access.
- [ ] **Step 3:** Run the tests. Expected: PASS. Commit: `add admin login and layout`.

### Task 13: Sections and locations

**Files:** Create `src/app/admin/{sections,locations}/page.tsx`, `src/features/admin/NamesManager.tsx`, `tests/e2e/admin-names.spec.ts`

**Interfaces:** Produces `<NamesManager title singular resource />`, where `resource` is `api.admin.sections` or `api.admin.locations`

- [ ] **Step 1:** Write failing tests for both pages: the table shows English and Arabic names; create adds a row; update changes it; blank Arabic shows an error; a failed save keeps the pop-up open; there is no delete button.
- [ ] **Step 2:** Implement once and use it twice. Run the tests (expected: PASS) and commit: `add sections and locations admin`.

### Task 14: Careers admin

**Files:** Create `src/app/admin/careers/{page.tsx,new/page.tsx,[id]/page.tsx}`, `src/features/admin/{CareerTable,CareerForm,useDraft}.tsx`, tests, `tests/e2e/admin-careers.spec.ts`

**Interfaces:** Produces `useDraft<T>(key: string): { saved: T | null; save(v: T): void; clear(): void }`, held in session storage

- [ ] **Step 1:** Write failing tests:
  - create, then find the job on `/en/careers` and `/ar/careers` in the same browser
  - edit keeps existing values; close removes it from the public list; reopen restores it
  - search matches English and Arabic titles
  - leaving with unsaved changes asks first
  - if saving returns `unauthorized`, the user logs in, returns, and is offered the unsaved draft
- [ ] **Step 2:** Implement with English and Arabic side by side (Arabic fields `dir="rtl"`), one list item per line, and section and location choices from the API. If there are none yet, link to create one.
- [ ] **Step 3:** Run the tests. Expected: PASS. Commit: `add careers admin`.

### Task 15: Candidates

**Files:** Create `src/app/admin/candidates/{page.tsx,[id]/page.tsx}`, `src/features/admin/{CandidateTable,CandidateDetail}.tsx`, `tests/e2e/admin-candidates.spec.ts`

- [ ] **Step 1:** Write failing tests: 45 seeded rows give three pages; career filter includes "General application"; search matches name and email; changing a filter returns to page 1; a new public application appears first; the CV downloads under its original name; a cover note containing `<script>` shows as plain text; a LinkedIn link opens with `rel="noopener noreferrer"`.
- [ ] **Step 2:** Implement, run the tests (expected: PASS) and commit: `add candidates admin`.

---

## Part D: Finish

### Task 16: Search, sharing and security headers

**Files:** Create `src/lib/seo.ts`, `src/app/{sitemap,robots}.ts`, `tests/e2e/seo.spec.ts`; modify `next.config.ts` and page metadata

**Interfaces:** Produces `pageMeta({ locale, path, title, description, image? }): Metadata`

- [ ] **Step 1:** Write failing tests: every public page has a unique title and description in each language, a canonical link and `en`, `ar` and `x-default` language links; preview robots blocks everything; production robots allows the site but blocks `/admin` and `/api`; the sitemap has every public page in both languages and no admin pages; responses carry a content security policy, `nosniff`, a referrer policy and frame protection.
- [ ] **Step 2:** Implement with organisation, article and job-posting data. Add old-to-new redirects for changed live paths, such as `/about-us` to `/en/about` and `/jobs/*` to `/en/careers`.
- [ ] **Step 3:** Run the tests. Expected: PASS. Commit: `add search metadata and security headers`.

### Task 17: Quality pass and handover

**Files:** Create `tests/e2e/a11y.spec.ts`, `README.md`, `docs/handover.md`

- [ ] **Step 1:** Run axe on every page type in both languages, and on admin. Expected: no violations.
- [ ] **Step 2:** Run the end-to-end tests in Chromium, Edge, Firefox and WebKit, with desktop and mobile sizes, split into parallel parts.
- [ ] **Step 3:** Run Lighthouse mobile on home, one service, projects and careers. Expected: 90+ performance, 95+ accessibility, 95+ SEO. For the SEO score, use a local production-style run against the mock server.
- [ ] **Step 4:** Check that `SITE_ENV=production` with sample data fails to build, and that production with the mock server builds and passes the smoke tests.
- [ ] **Step 5:** Review every page by eye in both languages at 360, 768 and 1440 px.
- [ ] **Step 6:** Write the handover: how to run it, edit content, swap images and fonts, connect the backend, the unverified facts list, the placeholder image list and the items still needed from Jinet.
- [ ] **Step 7:** Run every test once more. Expected: PASS. Commit: `complete quality pass and handover`.
