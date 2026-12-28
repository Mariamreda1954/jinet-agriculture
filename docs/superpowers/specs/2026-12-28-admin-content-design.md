# Admin screens for projects, services, products and news

Status: waiting for approval. Date: 28 December 2026.

## 1. Why

Jinet's staff should be able to add and change the site's projects, services, products and news without a developer. Today these are written in the code. The admin only manages careers, sections, locations and candidates.

This changes the first design in three places. Staff can now edit news, projects, products and services. These four kinds can be deleted; careers, sections and locations still cannot. Their content moves out of the code files, so the admin form, not the build, now checks that both languages are there. The map, filters and "next project" link that the first design gave Projects are not part of this work. Everything else there still applies.

## 2. Scope

**Goals**

- Four new admin screens: Projects, Services, Products, News.
- What is saved and published appears on the website, in English and Arabic.
- Today's content is moved in, so nothing is typed again.
- The backend developer gets an exact description of what to build.

**Not included**

- The backend, database, real admin account and photo storage. Someone else builds these.
- Editing About, Vision, Sustainability, the legal pages, page headings or company facts.
- Editing categories, more than one admin, roles, scheduled publishing, version history, or previewing a draft on the website.

**It has failed if**

- an unconfirmed fact or a draft reaches the public;
- a page of the public site breaks because the backend is down;
- the approved look or wording changes without anyone editing it.

**Limit until the backend is connected:** as with Careers, changes are kept in the browser they were made in. The "Demo" label stays.

## 3. Approaches

| Approach | For and against |
| --- | --- |
| **Same way as Careers (chosen by the client, 28 December)** | One admin and one login. Works as a demo now and connects to the planned backend later. The backend developer has more to build |
| A ready-made content system beside the site | Many features at once, but a second login, a second system to host, and it does not fit the planned backend |
| Screens that edit the code files | No database, but every change needs a new build, and staff would depend on GitHub |

## 4. The admin

The menu becomes: Careers, Candidates, Sections, Locations, Projects, Services, Products, News. It must still fit a phone.

### Lists

Each screen is a table with an Add button and a search by English or Arabic title.

```
Projects                                          [ Add project ]
Search titles [______________] [Search]

Photo  Title                    Place    State       Order    Change
[img]  West Minya Reclamation   Minya    Draft       ↑  ↓     Edit  Publish  Delete
[img]  East Owainat Farms       N. Valley Published  ↑  ↓     Edit  Hide     Delete
```

- **Publish / Hide** switches between Published and Draft at once. Drafts never appear on the website.
- **Order:** Projects, services and products are moved up or down, by buttons that also work by keyboard. They are off while a search is active. News has no order buttons: it is always newest first.
- **Delete** asks first and names the item. It cannot be undone, and the question says so and suggests hiding instead. Deleting a service also removes it from the projects that name it.
- Services, projects and products show all items on one page. News shows 20 to a page.

### Forms

Forms follow the career form: English and Arabic side by side, errors beside the field, a kept draft if the browser's Back button is used, and a question before leaving with unsaved changes.

- Everything is required in both languages, for drafts too. Optional parts are marked "Optional". If an optional part is filled in one language, the other is needed.
- Longer boxes take one item or paragraph per line. English and Arabic need the same number of lines.
- Steps, benefits and questions are repeating rows with Add, Remove and Move buttons.
- A new item starts as a Draft and goes last in the order. News is placed by its date.
- **The page address** is made from the English title when the item is first saved, and gets a number if it is taken. It never changes afterwards, so shared links keep working. The form shows it but does not let it be edited.

### Facts that need confirming

Some fields carry a tick box, "Confirmed by Jinet". It starts empty. The form explains: "Until this is ticked, visitors do not see it." In the demo they are labelled "To confirm", as now. A site connected to the backend never receives them, in preview or in production; there they are seen only in the admin.

### Fields

"Two languages" means an English and an Arabic value. Limits are in characters for each language.

| Projects | |
| --- | --- |
| Title | Two languages, 120 |
| Governorate | One of Egypt's 27 |
| Progress | Completed, Ongoing or Upcoming |
| Services | Any from the Services list. Optional, so a project stays editable when its only service is deleted |
| Crops | Two languages, 200. Optional |
| Irrigation | Two languages, 200. Optional |
| Size | Two languages, 60, with its unit. Optional, needs confirming |
| Year | 1980 to 2100. Optional, needs confirming |
| Jobs created | Whole number. Optional, needs confirming |
| Challenge, solution, result | Two languages, 1,000 each |
| Main photo | One |
| More photos | Up to 6. Optional |
| Before and after photos | Both or neither. Optional |

| Services | |
| --- | --- |
| Title | Two languages, 120. Used in the menu and as the page heading |
| Title in the numbered list | Two languages, 120. Optional; the title is used without it |
| Short text in the numbered list | Two languages, 200 |
| Summary | Two languages, 300. Under the page heading and in search results |
| Overview | Two languages, paragraphs |
| Why it matters | Two languages, paragraphs. Optional |
| Technologies | Two languages, list. Optional |
| Steps | Rows of title and text. Optional |
| Benefits | Rows of title and text. Optional |
| Questions | Rows of question and answer, each with a "Confirmed by Jinet" box. Optional |
| Main photo, more photos | One, and up to 3 |

| Products | |
| --- | --- |
| Title | Two languages, 120 |
| Category | Fruits, Vegetables or Grains |
| Summary | Two languages, 300 |
| Description | Two languages, paragraphs |
| Months available | At least one of 12 tick boxes |
| Varieties, packaging | Two languages, lists. Optional |
| Export markets | Two languages, list. Optional, needs confirming |
| Main photo, more photos | One, and up to 3 |

| News | |
| --- | --- |
| Title | Two languages, 120 |
| Category | Company News, Projects or Sustainability |
| Date | Needs confirming. Decides the order even while hidden, so visitors can tell which article is newer but not the date |
| Summary | Two languages, 300 |
| Article | Two languages, paragraphs |
| Photo | One |

For questions, today's ordinary questions arrive ticked and today's three unconfirmed claims arrive unticked. A paragraph or list line can have 2,000 characters, and a list 30 lines.

### Photos

"Choose photo" opens a window with two ways:

1. **Upload:** JPEG, PNG or WebP, up to 15 MB and at least 1,200 pixels wide, so it is not blurry. The browser shrinks it to at most 2,000 pixels on its longest side before saving, and removes hidden data such as the place it was taken.
2. **Photos already on the site:** the existing pictures, with their descriptions.

An uploaded photo needs a short description in both languages, for people who cannot see it and for search engines. The description is saved with the item. An uploaded photo belongs to the item it was added to; to use it elsewhere, upload it there too.

## 5. The website

Pages look the same as now, apart from the following.

- **Projects** gains cards for published projects under "Project profiles", and a page for each project. With no published project it shows today's "Details to come" text. The temporary redirect from single project pages to the list is removed.
- **A project page** uses the same building blocks as the product and service pages: heading, main photo, facts (place, progress, services, crops, irrigation, size, year, jobs), challenge, solution, result, photos, and before and after. A project whose services are all hidden or deleted leaves that line out.
- **Services** in the menu, the numbered list on the home and Services pages, and the strip on the Projects page all come from the published services. The heading "Six services, one chain" is used only when there are exactly six; otherwise it reads "Our services" / «خدماتنا».
- **Asking for a quote** works as now: the button on a product page opens the contact form with that product filled in. The names come from the published products.
- Empty optional parts leave out their heading too.
- Search engine data, the site map and page descriptions follow the published items. A deleted or hidden item answers "not found".

### Today's content

- Services, products and news arrive as Published, with the same wording, order and addresses, and the photos their pages show today. Extra photos that are listed in the code but never shown are not moved.
- **The six projects arrive as Drafts.** They are examples whose size, year and jobs are unconfirmed, and visitors do not see them today. Jinet checks and publishes each one.
- In a browser that already holds demo careers, those are kept when the new content is added.

### Speed and failures

- On the live site, a published change appears within about a minute, without a new build.
- If the backend does not answer, the last content received is shown. If there is none yet, the page still opens: lists offer "Try again", as Careers does, and the Services menu entry is a plain link.
- The site can be built while the backend is off.
- In the demo, a visitor's first view is today's content, and changes made in that browser replace it a moment later, as with Careers.

## 6. For the backend developer

Added to `openapi/jinet.yaml`, following its existing rules for login, errors and paging. For `services`, `projects`, `products` and `news`:

| Request | Purpose |
| --- | --- |
| `GET /{kind}`, `GET /{kind}/{slug}` | Public. Published items only, in display order |
| `GET /admin/{kind}`, `POST /admin/{kind}` | All items with search; add |
| `GET`, `PUT`, `DELETE /admin/{kind}/{id}` | Read, change, delete |
| `PUT /admin/{kind}/order` | The full list of ids in their new order. Not for news |
| `POST /admin/photos` | Upload one photo, answers with its id, address and size |
| `GET /photos/{id}` | Public photo file |

- **Public answers leave out drafts and unconfirmed facts entirely,** as if the field were empty. Admin answers contain the value and whether it is confirmed. News keeps its order by date. Hiding them only on the page would still let anyone read them.
- An uploaded photo that no item uses can be removed by the backend after a day.
- The backend repeats every check above, makes the page address, and checks that an upload really is a picture.
- If two windows edit the same item, the last save wins.
- The site's `/api` forwarding allows exactly these new requests, and `DELETE` only for these four kinds.
- Today's content is supplied as one data file, so the backend can be filled with it.

## 7. Rules for the build

- Pages use the shared `Api`, never `fetch`. Sample and live versions offer the same functions.
- In the demo, uploaded photos are kept in the browser's larger storage (IndexedDB), because the storage used for text holds only about 5 MB. If the browser refuses to store something, the form says so and keeps what was typed. Today the demo hides such a refusal, so the shared storage code that Careers uses must change too.
- Admin in English only; public text in both languages; Arabic never italic; WCAG AA; works from 360 pixels wide.
- The parent company's name stays off the site. The current test checks the starting content only; staff are not blocked from typing it.
- Tests come first, and today's pages must read the same before and after the content is moved.

**Build order,** each step finished and usable before the next:

1. The shared parts (photos, lists, order, publish) with News, the simplest kind
2. Products
3. Services, with the menu and numbered lists
4. Projects, with their new public cards and pages
5. The backend description, starting data file and handover notes, completed along the way and checked at the end

**Left to the builder:** component structure, how the last good answer is kept, picture shrinking method, exact spacing within the existing look.
