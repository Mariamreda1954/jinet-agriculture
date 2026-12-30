# Handover

For the developer who takes over this site, and for the person at Jinet who collects the missing information.

## Before launch

The site must not go public until these are done.

| Needed | From | Where it goes |
| --- | --- | --- |
| Backend built to `openapi/jinet.yaml` | Backend developer | `BACKEND_URL` |
| Domain name and hosting that runs Node.js 24 | Jinet | `SITE_URL` |
| Full privacy policy, terms and cookie policy | Jinet's legal team | `src/content/legal.ts` |
| Confirmation of the facts listed below | Jinet | The admin, or `company.ts` for company facts |
| Real photos, with permission to use them | Jinet | The admin; `public/images` and `src/content/images.ts` for the other pages |
| Skills and responsibilities for each job | Jinet HR | The careers admin |
| Proofreading by a native Arabic speaker | Jinet | `src/content/` and `messages/ar.json` |
| Original logo files and font licences | Jinet | `src/brand/` |

The current legal pages are one paragraph each. The cookie policy mentions analytics and marketing cookies, but the site uses none. The public pages set no cookies; they only keep the light or dark choice in the visitor's browser storage. The admin uses one login cookie, set by the backend.

## Facts to confirm

Visitors of the live site never see these until they are confirmed. The demo labels them "To confirm".

Confirmed in `src/content/company.ts`, by changing `verified: false` or `unconfirmed(...)` to `verified: true`:

- **Company figures** (`company.ts`): 12,000+ feddans reclaimed, 8 farms, 150,000 tons a year, 20+ export markets, 1,500+ employees
- **Sustainability figures** (`company.ts`): 40% less water, 12,000+ feddans in production, 1,500+ jobs supported
- **Milestones** (`company.ts`): the 2015, 2018, 2020, 2022 and 2024 entries
- **Certifications** (`company.ts`): GlobalG.A.P., ISO 22000, ISO 14001, HACCP

Confirmed in the admin, by ticking "Confirmed by Jinet" beside the fact:

- **Services**: one question each for modern farming, food processing and distribution
- **Products**: the export markets of all nine products
- **Projects**: the size, year and jobs created of all six projects. They are drafts, so Jinet also publishes each one
- **News**: the dates of all four articles

Jinet should also read these, which are shown as ordinary text: "12–24 months from survey to first harvest" on the land reclamation page, the "first commercial harvest" news article, and each product's season, varieties and packaging.

Some of the facts above disagree with each other:

- 12,000+ feddans are claimed, but the completed projects add up to 6,800.
- West Minya is dated 2021, but its first harvest is dated October 2026.
- The new brand is dated 2024 in the milestones and November 2026 in the news.

## Editing content

- Projects, services, products, news and careers are edited in the admin. The files `projects.ts`, `services.ts`, `products.ts` and `news.ts` in `src/content` are only the starting content. Changing them does not change a live site.
- The wording of all other pages is in `src/content/pages.ts`, with the legal text beside it.
- Buttons, form labels and menu names are in `messages/en.json` and `messages/ar.json`.
- English and Arabic sit side by side. A missing translation fails the build or the tests.
- Hassan Allam Holding is left out of the site at Jinet's request. A test fails if the name returns to the files. It cannot check what staff type in the admin.

To swap a photo that is not edited in the admin, put the new file in `public/images` and update its line in `src/content/images.ts`: size, description in both languages, and `placeholder: false`. To list the temporary photos, search that file for `placeholder: true`.

To change fonts, replace the files in `src/brand/fonts` and update `src/brand/fonts.ts`. To redraw the picture shown when a page is shared, run `node scripts/make-share-images.mjs`.

## Connecting the backend

1. Build the backend to `openapi/jinet.yaml`. It must repeat all validation, protect every admin request and never return a disk path.
2. Build the site with `NEXT_PUBLIC_DATA_MODE=live` and `BACKEND_URL` set, keeping `SITE_ENV=preview`. Set `SITE_URL` to exactly the address you open in the browser, or every form and the login are refused.
3. Fill the backend with `openapi/start-data.json`, today's projects, services, products and news. After changing the starting content, run `npm test -- -u` to write that file again.
4. Test the login, a career, an application with a CV, each form and the newsletter against it. Then add, publish, move, hide and delete an item of each kind, with an uploaded photo. Delete a career, a candidate, a section and a location too: a section or location that a career uses must be refused, and the candidates of a deleted career must stay.

Drafts and unconfirmed facts must be left out of every public answer by the backend. The site does not receive them, so it cannot hide them.

The site remembers each answer for one minute, so a published change appears within about a minute. If the backend stops answering, visitors keep seeing the last content the site received.

Uploaded photos are served from `/api/photos/{id}` on the site's own address. The browser makes them smaller and removes hidden data before sending, but the backend must still check that each file is a picture.

The browser only talks to `/api` on the site's own address, and the site forwards those requests. The backend can stay private. The sample login gives no real protection; it is only for demonstration.

The live connection has been tested against stand-ins, not a real backend. `tests/backend.mjs` is the one used by the browser tests; it answers only public requests for these four kinds.

## Search and security

- The website does not link to the admin. Staff open it at `/admin` on the same address, so both use the same data and login.
- Preview copies block search engines. Production allows them, except for `/admin` and `/api`.
- `/sitemap.xml` lists every page in both languages, plus the open jobs and everything published in the admin.
- Addresses from the old site lead to the new pages. The list is in `src/lib/movedPages.ts`.
- Security headers are in `src/lib/securityHeaders.ts`. The site only loads its own files, so an outside service such as analytics or a map must be added there first.
- When `SITE_URL` starts with `https://`, browsers are told to use only the secure address for one year. Make sure the certificate works before going live.
- Choose one address, with or without `www`, and redirect the other to it. Forms only work on the address in `SITE_URL`.
