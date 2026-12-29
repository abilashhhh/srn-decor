# SRN Decorations — Website

A fast, elegant, bilingual (English and Malayalam) website for **SRN Decorations**, an event management and decoration company based in **Palakkad, Kerala**.

Built with **Next.js 16**, **React 19**, **TypeScript** and **Tailwind CSS 4**, with Motion for animation and Lenis for smooth scrolling.

---

## Features

**Pages**

Every page exists in English at the plain URL and in Malayalam under `/ml` (e.g. `/services` and `/ml/services`).

| Route | What's there |
| --- | --- |
| `/` | Home: hero with a quick availability form, about, services, styles, stage designer, gallery, the kinds of work taken on, process, map, FAQ, call to action |
| `/services` | All services |
| `/services/[slug]` | One page per service (8 total): description, signature touches, packages, what's included and a photo gallery |
| `/packages` | Classic, Premium and Royal, and the budget estimator. **Switched off** by `show` in `src/config/site.ts`; it sends visitors to `/services` |
| `/design-your-stage` | Stage designer: style, colours, size, flowers and pieces drawn to scale. Labelled "just for fun", and it never shows a price |
| `/events`, `/events/[slug]` | Real events. Hidden until there is one in `src/data/events.ts` |
| `/gallery` | Filterable photo gallery with a full-screen lightbox |
| `/contact` | Enquiry form, contact details and the map of towns served |
| `/about` | Our story, values, the team behind the scenes, process and reviews |
| 404 | A bilingual "page not found" page |
| `/admin` | **Admin portal** (password-protected): inventory, availability, bookings and website enquiries — see below |

**Interactive features**

- **No prices on the site.** Visitors can share a rough budget range instead, in the stage designer and the enquiry form.
- **Budget estimator** (switched off by `show.estimator` in `src/config/site.ts`). Visitors choose the event type, number of guests, décor style and add-ons, and see a live price range. They can send it straight to WhatsApp or carry it into the contact form.
- **Quick availability check** in the hero section. It carries the event, date and guest count to WhatsApp (or to the enquiry form while no WhatsApp number is set). It never says whether a date is free.
- **Enquiry form.** It validates input in the browser and again on the server, blocks spam with a hidden honeypot field and per-device rate limiting, and delivers by email and/or webhook. A "Send via WhatsApp" fallback is always available.
- **Gallery lightbox** with swipe, keyboard navigation (← → Esc) and category filters.
- **English and Malayalam.** A language switch in the header, menu and footer moves to the same page in the other language and remembers the choice. Every word on the site, including form errors and pre-filled WhatsApp messages, is translated.
- **Signature styles.** Four décor moods (Kerala Traditional, Royal Grandeur, Garden Romance, Modern Minimal), each opening in the stage designer.
- **Design.** Forest green, champagne gold and warm ivory, in a light and a dark theme, on the website and in the admin portal. The site follows the visitor's device setting until they use the sun/moon button. Headings are Cormorant Garamond (Noto Serif Malayalam) and text is Manrope (Noto Sans Malayalam).
- **Mobile first.** A slim Call · WhatsApp · Enquire bar on phones, swipeable service cards, a sticky live estimate in the budget estimator, and Malayalam type sizes tuned for small screens.
- **Real map.** Palakkad district in 3D with the actual roads from the shop in Chittilamchery to each town served. It uses MapLibre with free OpenStreetMap data (OpenFreeMap tiles and AWS terrain tiles), so there is no API key. A drawing of the same map shows until it loads. Towns are in `src/data/content.ts`; roads and the district outline are in `src/data/map-geometry.json`.
- **Kasavu and pookalam details** in the background, drawn in CSS and SVG.

**SEO and quality**

- Metadata and Open Graph tags on every page, plus an auto-generated social-share image.
- Structured data for Google: `LocalBusiness`, `FAQPage`, `Service` and `BreadcrumbList`, in the page's language.
- `hreflang` links between the English and Malayalam version of every page, in both the page head and the sitemap.
- `sitemap.xml`, `robots.txt`, a web app manifest and app icons.
- Honours the "reduced motion" accessibility setting, keeps visible keyboard focus, and includes a skip-to-content link.
- Security headers, and images optimised through `next/image`.

---

## Getting started

Requires **Node.js 20.9+**.

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # run the production build
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run check        # typecheck + lint + build
```

---

## Customising the content

Nearly everything can be changed without touching the components.

| What | File |
| --- | --- |
| Phone, WhatsApp, email, address, hours, social links, Google profile, stats, year founded, and `confirmed` (what may be shown) | `src/config/site.ts` |
| Services: text, prices, photos, what's included | `src/data/services.ts` |
| Gallery photos and descriptions | `src/data/gallery.ts` |
| Reviews, FAQs, towns served, process steps, highlights, about text | `src/data/content.ts` |
| Budget-estimator prices | `src/data/estimator.ts` |
| Real events (with the family's permission) | `src/data/events.ts` |
| Films: YouTube links or files | `src/data/films.ts` |
| Stage designer options and starting points | `src/data/designer.ts` |
| Headings, buttons, labels, form messages and page titles | `src/i18n/dictionaries/en.ts` and `ml.ts` |
| Colours and fonts | `src/app/globals.css` (light colours under `:root`, dark under `[data-theme="dark"]`) and `src/app/fonts.ts` |

### Editing text in both languages

Text visitors read is written twice, side by side, as `{ en: "…", ml: "…" }` in the data files. The rest of the interface text lives in `src/i18n/dictionaries/en.ts`, mirrored key for key in `ml.ts`; TypeScript reports any key missing from the Malayalam file. Words in `{braces}` (such as `{price}` or `{name}`) are filled in by the code, so keep them as they are.

> The Malayalam text was written for this site and reads naturally, but have a native speaker proofread it (especially service names and FAQ answers) before launch.

### Using your own photos

The site currently uses free Unsplash stock photos as **placeholders**. To use real photos of SRN's work:

1. Put the photos in `public/gallery/`, for example `public/gallery/wedding-01.jpg`. Keep each under about 3 MB; 2000px wide is plenty.
2. In `src/data/gallery.ts`, set `id` to the path, e.g. `id: "/gallery/wedding-01.jpg"`, and write a short description in `alt`.
3. For service pages and other sections, replace the Unsplash ids with your own paths. They appear in `services.ts`, `styles.ts`, `hero.tsx`, `about.tsx`, `cta.tsx` and the page headers. When all photos are your own, set `confirmed.photos` to `true` in `site.ts` to remove the "sample photographs" notes.
4. Once no Unsplash photos remain, you can delete `remotePatterns` from `next.config.ts`.

---

## Admin portal

Open **`/admin`** and sign in. It is built for phones as well as computers.

| Section | What it does |
| --- | --- |
| **Dashboard** | Stock available today, what's out at events (and overdue), the next 14 days, low stock and new enquiries |
| **Inventory** | Every item with quantity owned, available today, out at events and in repair. Search, filter, add, edit, archive. Each item has a photo and a full history. |
| **Photos** | On an item, *Add photo* — take one with your phone or pick from the gallery. It's resized in the browser (to about 200–400 KB) before uploading. |
| **Update stock** | On an item: *bought*, *damaged → repair*, *repaired*, *lost*, or a *stock count* that sets the total |
| **Import / export** | Paste your list from Excel or Google Sheets, or upload a CSV. Items are matched by name, so re-importing updates quantities. Export downloads everything as a spreadsheet. |
| **Availability** | What's free right now, tomorrow, this weekend or for any dates |
| **Bookings** | A list or a month calendar. Reserve stock for an event → *Mark as dispatched* when it leaves → *Mark as returned* and count what came back. Damaged pieces go to repair; missing pieces are removed from stock. Double-booking is blocked. |
| **Enquiries** | Every website enquiry, with call / WhatsApp buttons, a status and notes. *Create booking* fills in a booking from the enquiry. |

**Trying it out:** on an empty dashboard, *Try it with sample data* loads 31 example items (some with photos), 8 bookings and 6 enquiries. *Remove sample data* deletes exactly those rows and nothing you've added.

**How availability is worked out:** available = owned − in repair − booked. Stock counts as booked while a reservation overlaps the dates, and from the moment it's dispatched until it's marked returned.

### Setting it up

- **On your computer:** just run `npm run dev` and open `http://localhost:3000/admin`. The password is `srn-admin` and the data lives in `data/srn.db` (not committed to git).
- **When the site goes live:**
  1. Set `ADMIN_PASSWORD` (and ideally `ADMIN_SESSION_SECRET`) in the hosting environment. Without a password the portal stays switched off.
  2. Create a free database at [turso.tech](https://turso.tech), then set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. Hosts like Vercel can't keep a local file, so this step is needed there. On your own server with a disk you can use `TURSO_DATABASE_URL=file:data/srn.db` instead.
  3. Tables are created automatically on first use.

The portal is excluded from search engines. Everyone shares one password; changing it signs everyone out.

### The database

The admin portal uses **libSQL** — SQLite, extended by [Turso](https://turso.tech) so it can also run as a hosted database. The same code talks to a local file during development and to Turso in production (`src/lib/db/client.ts`). Tables are created, and new columns added, automatically when the app starts.

| Table | Holds |
| --- | --- |
| `items` | Each stock item: name, category, unit, quantity owned, in repair, minimum to keep, location, notes, archived |
| `item_images` | One photo per item (stored in the database, so it works on any host) |
| `bookings` | Events stock is reserved for: dates, client, venue, status (reserved → out → returned, or cancelled) |
| `booking_items` | Which items and how many each booking uses, and what came back (returned / damaged) |
| `stock_movements` | The history log: every purchase, repair, loss, stock count, dispatch and return |
| `enquiries` | Website enquiries with status and notes |

- **Look inside it locally:** `sqlite3 data/srn.db` (built into macOS), or open `data/srn.db` in [DB Browser for SQLite](https://sqlitebrowser.org).
- **In production:** the Turso dashboard, or `turso db shell <database-name>`.
- **Back up:** download a copy of `data/srn.db` (local), or use Turso's built-in point-in-time restore. *Inventory → Export* also gives you the stock list as a spreadsheet.

---

## Receiving enquiries

The contact form posts to `/api/enquiry`. Every enquiry is saved to the admin portal's **Enquiries** inbox (once a database is set up). You can also have them emailed or sent to a spreadsheet. Copy `.env.example` to `.env.local` and set up any of these:

**Email (Resend)**
1. Create a free account at [resend.com](https://resend.com) and generate an API key.
2. Set `RESEND_API_KEY` and `ENQUIRY_TO_EMAIL`.
3. Optional: verify your own domain in Resend and set `ENQUIRY_FROM_EMAIL`.

**Google Sheets (free, via a webhook)**
1. Create a Google Sheet, then go to **Extensions → Apps Script** and paste in:
   ```js
   function doPost(e) {
     const d = JSON.parse(e.postData.contents);
     SpreadsheetApp.getActiveSpreadsheet().getActiveSheet().appendRow([
       new Date(), d.name, d.phone, d.email, d.eventType, d.eventDate,
       d.guests, d.budget, d.location, d.message,
     ]);
     return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
   }
   ```
2. Choose **Deploy → New deployment → Web app**, set "Who has access" to **Anyone**, and copy the URL.
3. Set `ENQUIRY_WEBHOOK_URL` to that URL.

During local development, enquiries are also printed to the terminal. In production, if no database, email or webhook is configured, the form shows an error and offers WhatsApp instead, so leads are never silently lost.

---

## Deploying

The easiest option is **[Vercel](https://vercel.com)** (the free tier works well):

1. Push this project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Add the environment variables from `.env.example`, including `NEXT_PUBLIC_SITE_URL`.
4. Deploy, then connect the domain (e.g. `srndecorations.in`) under **Settings → Domains**.

Any host that runs Node.js also works: `npm run build && npm run start`.

After launch:
- Add the site to **Google Search Console** and submit `https://<your-domain>/sitemap.xml`.
- Create or update the **Google Business Profile** for SRN Decorations, using the same name, phone and address as `site.ts`, and link it to the website.

---

## ✅ Before-launch checklist

Details that aren't confirmed are hidden from visitors, not filled with samples. Add each one (marked `TODO` in the code) and it appears:

- [ ] Real **phone**, **WhatsApp number**, **email** and **address** in `src/config/site.ts`
- [ ] Real **year founded** and **stats** (years, events, families)
- [ ] **Instagram / Facebook / YouTube** links (links left empty are hidden)
- [ ] **Your own photos** instead of the Unsplash placeholders. Showing stock photos as your own work would mislead customers.
- [ ] **Genuine client reviews** (with permission) in `src/data/content.ts`
- [ ] Real **starting prices** in `services.ts` and **estimator prices** in `estimator.ts`
- [ ] Check the **About** story and **FAQ** answers (especially payment terms)
- [ ] Have a native speaker **proofread the Malayalam** (`src/i18n/dictionaries/ml.ts` and the `ml:` text in `src/data/`)
- [ ] Set up **enquiry delivery** (Resend and/or Google Sheets)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live domain
- [ ] Admin portal: set `ADMIN_PASSWORD`, and a Turso database (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`)
- [ ] Confirm the **prices** and the **"at a glance" facts** in `services.ts`, then set `confirmed.prices` and `confirmed.facts` to `true` in `site.ts`. Until then packages say "Contact for Pricing" and estimates are marked as trial figures.
- [ ] Replace the placeholder "behind the scenes" photos on the About page

---

## Project structure

```
src/
├─ proxy.ts                  # Language routing: /… is English, /ml/… is Malayalam
├─ app/                      # Routes (Next.js App Router)
│  ├─ [lang]/                # Every page, once per language
│  │  ├─ layout.tsx          # Fonts, metadata, header/footer, global UI
│  │  ├─ page.tsx            # Home
│  │  ├─ services/           # /services and /services/[slug]
│  │  └─ gallery/ contact/   # /gallery, /contact
│  ├─ admin/                 # Admin portal (login, dashboard, inventory, bookings…)
│  │  └─ actions.ts          # Server actions: every change goes through here
│  ├─ global-not-found.tsx   # Bilingual 404 page
│  ├─ api/enquiry/route.ts   # Enquiry form backend
│  ├─ opengraph-image.tsx    # Auto-generated social share image
│  ├─ sitemap.ts robots.ts manifest.ts icon.svg apple-icon.tsx
│  └─ globals.css            # Design tokens, type scale & utilities
├─ i18n/                     # Languages, dictionaries (en.ts, ml.ts) and helpers
├─ components/
│  ├─ layout/                # Header, footer, mobile action bar, floating buttons
│  ├─ sections/              # Page sections (hero, estimator, FAQ…)
│  ├─ gallery/               # Gallery grid + lightbox
│  ├─ forms/                 # Enquiry form
│  ├─ admin/                 # Admin shell, forms and building blocks
│  └─ ui/                    # Buttons, motion helpers, icons, logo…
├─ config/site.ts            # ← Business details (edit me)
├─ data/                     # ← Content (edit me)
└─ lib/
   ├─ admin/                 # Inventory, bookings, enquiries, sign-in
   ├─ db/client.ts           # Database connection and tables
   └─ …                      # Validation, SEO, dates, smooth scroll, utils
```

---

Placeholder photography from [Unsplash](https://unsplash.com) (free to use under the Unsplash License).
