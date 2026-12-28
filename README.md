# Jinet website

The public website of Jinet Agriculture Corporation in English and Arabic, and an English admin for careers, applications, projects, services, products and news. Built with Next.js, TypeScript and React.

This repository is the front end only. Until the backend is connected, the site runs on built-in sample data: forms and the admin work, but nothing is sent or stored outside the visitor's browser.

## Run it

Needs Node 24 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000/en, http://localhost:3000/ar or http://localhost:3000/admin.

## Check it

| Command | What it checks |
| --- | --- |
| `npm run lint` and `npm run typecheck` | Code rules and types |
| `npm test` | Unit tests |
| `npm run test:e2e` | Every page and form in Chrome, on a preview copy and a production copy |
| `npm run test:browsers` | The same in Chrome, Edge, Firefox, Safari's engine, Android and iPhone sizes |

Before the first browser test, run `npx playwright install firefox webkit`. Chrome and Edge must be installed.

## Settings

Copy `.env.example` to `.env.local`. Set them both when building the site and when running it, and build again after changing one.

| Setting | Meaning |
| --- | --- |
| `NEXT_PUBLIC_DATA_MODE` | `sample` for demo data, `live` for the real backend |
| `SITE_ENV` | `preview` hides the site from search engines and labels unconfirmed facts; `production` hides those facts |
| `SITE_URL` | The public address, without a slash at the end |
| `BACKEND_URL` | The private backend address, for live data only |

A production site refuses to start on sample data.

The demo admin login is in `src/lib/api/sample.ts`.

## More

See [docs/handover.md](docs/handover.md) for editing content, connecting the backend and what is needed before launch.
