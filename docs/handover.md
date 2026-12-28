# Handover

For the developer who takes over this site, and for the person at Jinet who collects the missing information.

## Before launch

The site must not go public until these are done.

| Needed | From | Where it goes |
| --- | --- | --- |
| Backend built to `openapi/jinet.yaml` | Backend developer | `BACKEND_URL` |
| Domain name and hosting that runs Node.js 24 | Jinet | `SITE_URL` |
| Full privacy policy, terms and cookie policy | Jinet's legal team | `src/content/legal.ts` |
| Confirmation of the facts listed below | Jinet | `src/content/` |
| Real photos, with permission to use them | Jinet | `public/images` and `src/content/images.ts` |
| Skills and responsibilities for each job | Jinet HR | The careers admin |
| Proofreading by a native Arabic speaker | Jinet | `src/content/` and `messages/ar.json` |
| Original logo files and font licences | Jinet | `src/brand/` |

The current legal pages are one paragraph each. The cookie policy mentions analytics and marketing cookies, but the site uses none. The public pages set no cookies; they only keep the light or dark choice in the visitor's browser storage. The admin uses one login cookie, set by the backend.

## Facts to confirm

Each has `verified: false` or `unconfirmed(...)` in its file. The preview labels them "To confirm" where they appear, and production hides them. Once Jinet confirms a fact, change it to `verified: true`.

- **Company figures** (`company.ts`): 12,000+ feddans reclaimed, 8 farms, 150,000 tons a year, 20+ export markets, 1,500+ employees
- **Sustainability figures** (`company.ts`): 40% less water, 12,000+ feddans in production, 1,500+ jobs supported
- **Milestones** (`company.ts`): the 2015, 2018, 2020, 2022 and 2024 entries
- **Certifications** (`company.ts`): GlobalG.A.P., ISO 22000, ISO 14001, HACCP
- **Services** (`services.ts`): one claim each for modern farming, food processing and distribution
- **Products** (`products.ts`): the export markets of all nine products
- **Projects** (`projects.ts`): the size, year and jobs created of all six projects
- **News** (`news.ts`): the dates of all four articles

Jinet should also read these, which are shown as ordinary text: "12–24 months from survey to first harvest" on the land reclamation page, the "first commercial harvest" news article, and each product's season, varieties and packaging.

Some of the facts above disagree with each other:

- 12,000+ feddans are claimed, but the completed projects add up to 6,800.
- West Minya is dated 2021, but its first harvest is dated October 2026.
- The new brand is dated 2024 in the milestones and November 2026 in the news.

Not every fact in these files is shown at the moment. Project details, for example, wait behind the "Details to come" section.

## Editing content

- Page wording is in `src/content/pages.ts`. Services, products, projects, news and legal text each have their own file beside it.
- Buttons, form labels and menu names are in `messages/en.json` and `messages/ar.json`.
- English and Arabic sit side by side. A missing translation fails the build or the tests.
- Hassan Allam Holding is left out of the site at Jinet's request. A test fails if the name returns.

To swap a photo, put the new file in `public/images` and update its line in `src/content/images.ts`: size, description in both languages, and `placeholder: false`. To list the temporary photos, search that file for `placeholder: true`.

To change fonts, replace the files in `src/brand/fonts` and update `src/brand/fonts.ts`. To redraw the picture shown when a page is shared, run `node scripts/make-share-images.mjs`.

## Connecting the backend

1. Build the backend to `openapi/jinet.yaml`. It must repeat all validation, protect every admin request and never return a disk path.
2. Build the site with `NEXT_PUBLIC_DATA_MODE=live` and `BACKEND_URL` set, keeping `SITE_ENV=preview`. Set `SITE_URL` to exactly the address you open in the browser, or every form and the login are refused.
3. Test the login, a career, an application with a CV, each form and the newsletter against it.

The browser only talks to `/api` on the site's own address, and the site forwards those requests. The backend can stay private. The sample login gives no real protection; it is only for demonstration.

The live connection has been tested against a mock server, not a real backend.

## Search and security

- The website does not link to the admin. Staff open it at `/admin` on the same address, so both use the same data and login.
- Preview copies block search engines. Production allows them, except for `/admin` and `/api`.
- `/sitemap.xml` lists every page in both languages, plus the open jobs.
- Addresses from the old site lead to the new pages. The list is in `src/lib/movedPages.ts`.
- Security headers are in `src/lib/securityHeaders.ts`. The site only loads its own files, so an outside service such as analytics or a map must be added there first.
- When `SITE_URL` starts with `https://`, browsers are told to use only the secure address for one year. Make sure the certificate works before going live.
- Choose one address, with or without `www`, and redirect the other to it. Forms only work on the address in `SITE_URL`.
