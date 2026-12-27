# Jinet website: front-end design

> **Update, 27 December 2026:** the look, menu, homepage order and page layouts of the public site now follow `docs/sources/mockup.html` exactly, at the client's request. Where this document differs on those points, the mockup wins. The admin, data contract, languages and accessibility rules below still apply.

Date: 26 December 2026
Status: approved by the client on 26 December 2026

## 1. Purpose

Jinet Agriculture Corporation, a Hassan Allam Holding subsidiary, needs a premium bilingual website that follows its 2024 brand manual, plus a small admin area for managing careers. A separate backend (Postgres, three layers) will be built later. This project is the **front end only**.

Main visitors: export buyers, land and investment partners, suppliers, job applicants, press. Admin users: Jinet HR staff.

### Goals
- Look recognisably Jinet: brand colours, italic headlines, brackets, abstract fruit shapes.
- Full English and Arabic, with true right-to-left layouts.
- Every screen works on sample data, so it can be reviewed before the backend exists.
- Connecting the backend means changing one layer, not the pages.

### Non-goals
- No database, email sending, file storage or real authentication.
- No admin editing of news, projects, products or services. A developer updates these in the code (decided by the client).
- No online shop, customer accounts, site search or dark mode.
- No candidate status workflow, admin user management or roles.

### What would make this a failure
- It looks like a generic corporate template, or breaks the brand manual.
- Arabic looks like an afterthought.
- Unverified figures or certifications go public.
- A form tells a real visitor "sent" when nothing was sent.

## 2. Approaches considered

**Platform**

| Option | Trade-off |
|---|---|
| Improve the existing WordPress site | Quickest and staff can edit content, but does not fit the planned separate backend |
| **Next.js, TypeScript, Tailwind (chosen)** | Pages are readable by Google, handles two languages well, one codebase for site and admin. Needs hosting that runs Node.js |
| React single-page app | Simple hosting, but weaker for search |

**Visual direction**

| Option | Trade-off |
|---|---|
| **Combined (chosen)** | Layout from the zip redesign, brand treatment from the manual. More design work |
| Zip redesign unchanged | Clean, but only three colours and upright headlines, which breaks the manual |
| Polish the live site | Least visible improvement, and its brackets are drawn incorrectly |

**Content editing:** developer edits files in the code (chosen by the client) over extra admin screens.

## 3. Sources, in order of authority

1. Brand manual PDF: colours, type, logo, brackets, imagery.
2. The client's handwritten notes: admin screens and careers data.
3. The live test site: page list, English and Arabic text, real farm photos.
4. The zip redesign: page layouts and section order only.
5. The single HTML file: reference for brackets and fruit shapes.

If sources disagree, the higher one wins.

Where they are:
- Manual: `docs/sources/brand-manual.pdf`
- Notes: `docs/sources/notes-admin.jpg`, `notes-backend.jpg`, `notes-schema.jpg` in this project
- Live test site: https://eminent-ivory-barracuda-42.hostingersite.com/ (Arabic under `/ar/`)
- Zip: `docs/sources/redesign.zip`
- HTML file: `docs/sources/mockup.html`

## 4. Brand system

### Colours
| Name | Hex | Use |
|---|---|---|
| Green | `#215834` | Main brand surface, primary text on light surfaces |
| Lime | `#E1E92F` | Headlines and brackets on green or brown, main buttons |
| Greige | `#D0CDCA` | Quiet panels |
| Brown | `#684233` | Alternate surface, text on greige or lime |
| Black / White | `#000000` / `#FFFFFF` | Text, page background |

Secondary colours appear only in fruit shapes and small accents: `#FF6800`, `#A61932`, `#E40032`, `#FDDB32`, `#FFBA9D`, `#AF6E05`, `#1D418E`, `#BECFE5`.

The manual allows white on lime for the logo. The site will not use it for text, because it is unreadable. All text must meet WCAG AA contrast.

### Type
| Role | Brand font | Free stand-in until licences arrive |
|---|---|---|
| Headlines, always italic in English | Sharp Sans No1 Semibold Italic | Plus Jakarta Sans 600 italic |
| Subtitles, short text | Recoleta Regular | Fraunces 400 |
| Body and interface | Neufile Grotesk | Public Sans |
| Arabic headlines and body | Not specified in the manual | IBM Plex Sans Arabic |

Arabic is never italicised. Fonts are served from the site itself, and swapping a font must be a one-place change.

### Brackets
Redrawn from the manual as SVG, not with rounded borders. The left bracket has a square top arm and a curved foot, **both pointing left**. The right bracket mirrors it. The stem stretches to any height while the ends keep their shape. The pair is symmetrical, so it stays the same in Arabic.

### Logo, shapes and photos
- Use original logo files. Until they are supplied, use the SVG logos already on the live site: English in the header of `/`, Arabic in the header of `/ar/`. Never outline, rotate, fade, crop or add shadow. Keep clear space equal to the dot of the "i".
- The Arabic logo is used on Arabic pages.
- Fruit shapes: tomatoes, cranberries, oranges, cucumbers, peas, carrots. They are circles, rounded bars and tapered bars, redrawn as SVG from manual page 30.
- Corners are square, with no gradients or drop shadows.
- For now, any available image may be used, including those in the zip (client decision, 26 December 2026). Every image is listed in one file with its source and a `placeholder` flag, so temporary ones can be found and swapped before launch.
- Motion is short and restrained, and is off for visitors who ask for reduced motion.

## 5. Site map

English is at `/en/...` and Arabic at `/ar/...`, with the same English slugs in both. `/` redirects to `/en`. The language switch keeps the visitor on the same page.

| Page | Path | Contents |
|---|---|---|
| Home | `/` | See section 6 |
| About | `/about` | Overview, Hassan Allam Holding, vision, mission, values, milestones, certifications |
| Services | `/services` | Six services |
| Service detail | `/services/[slug]` | Overview, why it matters, process, technologies, benefits, related projects, questions, call to action |
| Projects | `/projects` | Map of governorates, filters by service, governorate, status and year |
| Project detail | `/projects/[slug]` | Key facts, challenge, solution, result, before/after when both photos exist, gallery, next project |
| Products | `/products` | Nine products, category filter |
| Product detail | `/products/[slug]` | Description, season calendar, varieties, packaging, markets, quote button |
| Sustainability | `/sustainability` | Approach, four pillars, figures |
| News | `/news` | Four articles, category filter |
| Article | `/news/[slug]` | Article, related articles |
| Careers | `/careers` | Why Jinet, open jobs, filters by section and location, general application |
| Job detail | `/careers/[id]` | Responsibilities, skills, qualifications, application form |
| Contact | `/contact` | Details, map link, four forms: general, partnership, supplier, quote |
| Legal | `/privacy`, `/terms`, `/cookies` | Existing text |
| Not found / error | any | Branded, with a route home |

Main menu: Home, About (with Sustainability, News, Careers), Services, Projects, Products, language, Get in Touch.

## 6. Homepage, top to bottom

1. Hero: full-width farm photo with a green panel, brackets, italic lime headline, two buttons (Our Services, Get in Touch).
2. Figures strip on greige.
3. About, with a bracketed photo and the Hassan Allam link.
4. Six services as a numbered list.
5. Seven-step reclamation journey on green.
6. Three featured projects.
7. Four products, on colour panels with fruit shapes.
8. Four sustainability pillars on brown.
9. Three latest articles.
10. Partnership call to action and footer.

The client approves this page before the public inner pages are built. Approval covers English and Arabic, on desktop and mobile, viewed on a local or password-protected preview. Data and admin work can continue while waiting.

## 7. Admin

English only, at `/admin`, hidden from search engines. Plain and practical, using brand colours lightly.

| Screen | Path | Behaviour |
|---|---|---|
| Login | `/admin/login` | Email and password, error message, redirects to careers |
| Careers | `/admin/careers` | Table: title, section, location, type, status, created. Search, create, edit, open/close |
| Career form | `/admin/careers/new`, `/admin/careers/[id]` | English and Arabic fields side by side |
| Candidates | `/admin/candidates` | Table: name, career, email, phone, applied date. Filter by career, search by name or email |
| Candidate detail | `/admin/candidates/[id]` | All submitted details, CV download |
| Sections | `/admin/sections` | Table with create and update in a pop-up |
| Locations | `/admin/locations` | Table with create and update in a pop-up |

- There is no delete, because the notes ask only for create and update. Careers are closed instead.
- Tables have paging, 20 rows a page, and clear loading, empty and error states.
- Leaving a form with unsaved changes shows a warning.
- An expired session returns the user to login.

## 8. Data

Items marked + are proposed additions to the client's notes.

**Section:** `id`, `nameEn`, `nameAr`+
**Location (project site):** `id`, `nameEn`, `nameAr`+

**Career:** `id`, `titleEn`, `titleAr`+, `skillsEn/Ar`, `qualificationsEn/Ar`, `responsibilitiesEn/Ar` (each a list, one item per line), `type` (`full_time` or `part_time`), `sectionId`, `locationId`, `status`+ (`open` or `closed`), `createdAt`+

**Application:** `id`, `careerId` (empty for a general application+), `position`+ (typed by general applicants), `fullName`, `email`, `phone`, `linkedinUrl`, `cvFileName`, `coverNote`, `consent`+, `appliedAt`+

Arabic fields are required in the admin, so no Arabic page shows English text by accident. Public pages show open careers only; a closed job link explains that the position is closed.

### Form rules
- Application: name, email, CV and consent are required. Position is required for general applications. CV must be PDF, DOC or DOCX, max 5 MB.
- Contact forms keep the live site's fields and required markers.
- Errors appear beside the field in the visitor's language. Entered data is kept if sending fails.

## 9. Connecting to the backend

Pages never call the network directly. They use one data layer with two versions, chosen by an environment setting: **sample** (default for now) and **live**.

Backend requests:

| Request | Purpose |
|---|---|
| `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Admin session in a secure, HTTP-only cookie |
| `GET /careers`, `GET /careers/{id}` | Public, open careers |
| `POST /applications` | Public, form data with the CV file |
| `POST /enquiries` | Public, all four contact forms, with a `type` |
| `POST /newsletter` | Public, email signup |
| `GET, POST /admin/careers`, `GET, PUT /admin/careers/{id}` | Admin |
| `GET /admin/applications`, `GET /admin/applications/{id}` | Admin |
| `GET /admin/applications/{id}/cv` | Admin, protected CV download |
| `GET, POST /admin/sections`, `PUT /admin/sections/{id}` | Admin; same for `/admin/locations` |

- Public section and location filters are built from the open careers.
- Lists return `{ items, total, page, pageSize }`. Errors return `{ code, message, fields }`.
- The backend must repeat all validation, protect every admin request, and never return a disk path such as `C:/files/...`.
- `POST /enquiries` and `POST /newsletter` are not in the client's notes, but the public forms need them.

These are delivered as an OpenAPI file for the backend developer.

The live version is fully written now and tested against a mock server generated from that file. The browser calls only the site's own `/api/...` address, which Next.js forwards to the backend. This keeps the login cookie on one domain. Requests that change data are protected against cross-site use. Final testing against the real backend happens when it exists.

**Sample mode** keeps changes in the browser only and shows a visible "Demo: nothing is sent" notice on forms and admin. A public production build must refuse to run in sample mode. **This project therefore ends with an approved preview and handover; the public launch happens once the backend is connected.** The sample login is for demonstration and gives no real protection.

## 10. Content rules

- Site content lives in typed files, with English and Arabic together. A missing translation fails the build.
- Text is copied from the live site, then edited lightly for clarity. Its English and Arabic pages have matching sections, checked on 26 December 2026.
- Two gaps: the legal pages are only about 35 words each, so Jinet's legal team must supply full text; and the four sample jobs have no separate skills or responsibilities, so the builder writes sample text in both languages, marked as sample.
- Unconfirmed facts are marked `verified: false`. They show with a "To confirm" label in preview and are hidden in production. A section left with nothing confirmed disappears completely, and filters or sorting that depend on hidden values adjust. The homepage must look finished without its figures strip.
- To be confirmed by Jinet: all headline figures, project sizes, dates and jobs created, export markets, certifications, milestones, the 40% water saving, and news dates. Known conflicts: 12,000+ feddans against 6,800 in completed projects; West Minya dated 2021 but first harvest in October 2026; brand launch dated 2024 and November 2026.

## 11. Quality bar

- Works from 360 px wide upwards, in current Chrome, Edge, Safari and Firefox.
- WCAG 2.2 AA, including keyboard use and visible focus.
- Lighthouse mobile scores on key public pages: 90+ performance, 95+ accessibility, 95+ SEO.
- Titles, descriptions, language links, sitemap and organisation data in both languages.
- Search engines are blocked in preview and allowed only in production.
- Automated tests cover forms, admin flows, language switching and accessibility.

## 12. Order of work

1. Project setup and languages
2. Brand system and shared parts
3. Data layer, sample data and OpenAPI file
4. Homepage, **then client approval**
5. Public pages
6. Public careers and application form
7. Admin login and layout
8. Sections and locations
9. Careers admin
10. Candidates
11. Testing and fixes
12. Handover

## 13. Needed from Jinet

None of these stops the build from starting, but all are needed before launch: original logo files, font licences, confirmed facts, full legal text, native Arabic proofreading, more real photography, the final domain and Node.js hosting.

## 14. Left to the builder

Library choices, folder structure, component names, exact spacing, map drawing, animation details and test tools.
