# SRN Decorations — Website

A fast, elegant, bilingual (English and Malayalam) website for **SRN Decorations**, an event management and decoration company based in **Palakkad, Kerala**.

Built with **Next.js 16**, **React 19**, **TypeScript** and **Tailwind CSS 4**, with Motion for animation and Lenis for smooth scrolling.

---

## Features

**Pages**

Every page exists in English at the plain URL and in Malayalam under `/ml` (e.g. `/services` and `/ml/services`).

| Route | What's there |
| --- | --- |
| `/` | Home: hero with a quick availability form, about, services, styles, stage designer, gallery, all kinds of work, map, call to action |
| `/services` | All services |
| `/services/[slug]` | One page per service (8 total): description, signature touches, what's included and a photo gallery |
| `/packages` | Switched off: leads to `/services`. Classic, Premium, Royal and the budget estimator come back with `show` in `src/config/site.ts` |
| `/design-your-stage` | Stage designer: style, colours, size, flowers and 25 pieces drawn to scale. Marked as just for fun, with no prices |
| `/events`, `/events/[slug]` | Real events. Hidden until there is one in `src/data/events.ts` |
| `/gallery` | Filterable photo gallery with a full-screen lightbox |
| `/contact` | Enquiry form, contact details and the map of towns served |
| `/about` | Our story, values, the team behind the scenes and reviews |
| 404 | A bilingual "page not found" page |
| `/admin` | **SRN Business Management System** (sign-in needed) for SRN Decorations and SRN Scaffoldings, see below |

**Interactive features**

- **Budget estimator (switched off).** Visitors choose the event type, number of guests, décor style and add-ons, and see a live price range. They can send it straight to WhatsApp or carry it into the contact form.
- **Quick availability check** in the hero section. It carries the event, date and guest count to WhatsApp (or to the enquiry form while no WhatsApp number is set). It never says whether a date is free.
- **Enquiry form.** It validates input in the browser and again on the server, blocks spam with a hidden honeypot field and per-device rate limiting, and delivers by email and/or webhook. A "Send via WhatsApp" fallback is always available.
- **Gallery lightbox** with swipe, keyboard navigation (← → Esc) and category filters.
- **English and Malayalam.** A language switch in the header, menu and footer moves to the same page in the other language and remembers the choice. Every word on the site, including form errors and pre-filled WhatsApp messages, is translated.
- **Signature styles.** Four décor moods (Kerala Traditional, Royal Grandeur, Garden Romance, Modern Minimal), each opening in the stage designer.
- **Design.** Forest green, champagne gold and warm ivory, in a light and a dark theme, on the website and in the admin portal. The site follows the visitor's device setting until they use the sun/moon button. Headings are Cormorant Garamond (Noto Serif Malayalam) and text is Manrope (Noto Sans Malayalam).
- **Mobile first.** A slim Call · WhatsApp · Enquire bar on phones, swipeable service cards, and Malayalam type sizes tuned for small screens.
- **Real map.** Palakkad district in 3D with the actual roads from our place in Chittilamchery to each town served. It uses MapLibre with free OpenStreetMap data (OpenFreeMap tiles and AWS terrain tiles), so there is no API key. A drawing of the same map shows until it loads. Towns are in `src/data/content.ts`; roads and the district outline are in `src/data/map-geometry.json`.
- **Kasavu and pookalam details** in the background, drawn in CSS and SVG.

**SEO and quality**

- Metadata and Open Graph tags on every page, plus an auto-generated social-share image.
- Structured data for Google: `LocalBusiness`, `Service` and `BreadcrumbList`, in the page's language.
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
| Phone, WhatsApp, email, address, hours, social links, Google profile, stats, year founded, `show` (sections switched on or off) and `confirmed` (what may be shown) | `src/config/site.ts` |
| Services: text, prices, photos, what's included | `src/data/services.ts` |
| Gallery photos and descriptions | `src/data/gallery.ts` |
| Reviews, towns served, highlights, about text | `src/data/content.ts` |
| Budget-estimator prices | `src/data/estimator.ts` |
| Real events (with the family's permission) | `src/data/events.ts` |
| Films: YouTube links or files | `src/data/films.ts` |
| Stage designer options and starting points | `src/data/designer.ts` |
| Headings, buttons, labels, form messages and page titles | `src/i18n/dictionaries/en.ts` and `ml.ts` |
| Colours and fonts | `src/app/globals.css` (light colours under `:root`, dark under `[data-theme="dark"]`) and `src/app/fonts.ts` |

### Editing text in both languages

Text visitors read is written twice, side by side, as `{ en: "…", ml: "…" }` in the data files. The rest of the interface text lives in `src/i18n/dictionaries/en.ts`, mirrored key for key in `ml.ts`; TypeScript reports any key missing from the Malayalam file. Words in `{braces}` (such as `{price}` or `{name}`) are filled in by the code, so keep them as they are.

> The Malayalam text was written for this site and reads naturally, but have a native speaker proofread it (especially service names) before launch.

### Using your own photos

The site currently uses free Unsplash stock photos as **placeholders**. To use real photos of SRN's work:

1. Put the photos in `public/gallery/`, for example `public/gallery/wedding-01.jpg`. Keep each under about 3 MB; 2000px wide is plenty.
2. In `src/data/gallery.ts`, set `id` to the path, e.g. `id: "/gallery/wedding-01.jpg"`, and write a short description in `alt`.
3. For service pages and other sections, replace the Unsplash ids with your own paths. They appear in `services.ts`, `styles.ts`, `hero.tsx`, `about.tsx`, `cta.tsx` and the page headers. When all photos are your own, set `confirmed.photos` to `true` in `site.ts` to remove the "sample photographs" notes.
4. Once no Unsplash photos remain, you can delete `remotePatterns` from `next.config.ts`.

---

## Admin portal: SRN Business Management System

Open **`/admin`** and sign in. It is made for phones first, in English and Malayalam. The switch at the top changes between **SRN Decorations** and **SRN Scaffoldings**, whose records are kept fully separate.

| Section | What it does |
| --- | --- |
| **Dashboard** | Today's stock, what is out, overdue, dues and approvals for the chosen business |
| **Inventory** | Stock with English and Malayalam names, photos, stock changes, history, import and export |
| **Bookings** (Decorations) | Reserve stock for an event, send out, take back. Double-booking is blocked |
| **Rental orders** (Scaffoldings) | Part deliveries and part returns, damaged and missing pieces, due dates, who has what, printed receipts |
| **Customers** | Ledger of bills and payments, statement PDF, reminders on WhatsApp |
| **Bills** | Numbered per business, part payments, PDF, *Share PDF on WhatsApp* |
| **Employees** | Profiles, separate check-in and check-out, daily wage and what was actually paid, portal access |
| **Cashbook, Reports** | Money in and out by day; reports as PDF or Excel |
| **Approvals, Activity, Deleted records** | Staff requests, the full history, and restoring deleted records |
| **Settings** | Language, text size, business details, accounts and permissions, backups |

**Availability** = owned − in repair − booked or with customers. **Search** works across English, Malayalam and Malayalam typed in English letters.

### Who may do what

Main Admins can do everything. Staff accounts have a list of permissions (`src/lib/admin/permissions.ts`), checked on the server for every page and every change. Staff changes to stock, and changing, cancelling or deleting bookings and bills, wait for an admin. Nothing is erased: deleted records are hidden, listed under *Deleted records* and can be restored. The activity history can't be edited, not even in the database.

### Setting it up

- **On your computer:** run `npm run dev` and open `http://localhost:3000/admin`. The first sign-in is `admin` with `srn-admin`, and the data lives in `data/srn.db` (not committed to git).
- **When the site goes live:**
  1. Set `ADMIN_PASSWORD`. The first sign-in with the username `admin` creates the first Main Admin. Change the password in *Settings* and add the other accounts there.
  2. Create a database at [turso.tech](https://turso.tech) and set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. On your own server with a disk, `TURSO_DATABASE_URL=file:data/srn.db` works too.
  3. Set `CRON_SECRET` for the nightly backup (`vercel.json`, 2 AM India time). Without it, the backup runs when someone first opens the portal that day. Set `BACKUP_EMAIL` to receive a copy by email.
  4. Tables are created and updated automatically (`src/lib/db/migrations.ts`). Updates only add; they never delete data. Take a Turso backup before updating a live site.

**Forgotten admin password:** another Main Admin can set a new one in *Settings → Accounts*. If nobody can sign in, set `ADMIN_RECOVERY_PASSWORD` (10 characters or more) in the hosting settings, redeploy, sign in with your username and that password, then remove the setting.

**WhatsApp:** sharing bills uses the phone's own share screen and needs no setup. The `WHATSAPP_…` settings are only for automatic alerts to admins through Meta's official API.

**Trying it out:** *Settings → Sample data* adds a few made-up records to both businesses and removes them again, along with anything made for a sample customer or employee.

**Importing stock:** the CSV may have a `photo` column naming one of the ready-made photos in `src/lib/admin/photos` (for example `sheet` or `prop`).

### The database

**libSQL** (SQLite, hosted by [Turso](https://turso.tech)): a local file during development, Turso in production (`src/lib/db/client.ts`). Money is stored in paise.

| Tables | Hold |
| --- | --- |
| `users`, `sessions`, `login_attempts` | Accounts with hashed passwords, and who is signed in |
| `items`, `item_images`, `stock_movements` | Stock of both businesses, photos and every stock change |
| `bookings`, `booking_items` | Decoration bookings |
| `orders`, `order_items`, `receipts`, `receipt_items` | Scaffolding rentals and each delivery or return |
| `customers`, `enquiries` | Customers and website enquiries |
| `invoices`, `invoice_items`, `payments`, `cash_entries` | Bills, money received, expenses |
| `employees`, `attendance`, `wage_payments` | Staff, working days, wages paid |
| `approvals`, `audit_log`, `notifications`, `notification_seen` | Requests, history, notifications |
| `settings`, `pictures`, `backups`, `op_keys`, `schema_migrations` | Business details, logos and photos, backups, double-tap protection, database version |

- **Back up:** *Settings → Backup and restore* keeps nightly copies and lets you download or restore one. Photos and accounts are not in these copies, so keep Turso's own point-in-time restore as well.
- **Look inside it locally:** `sqlite3 data/srn.db`. In production, use the Turso dashboard.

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

- [x] Real **phone**, **WhatsApp number**, **address** and **logo** (`public/brand/`)
- [ ] Real **email** in `src/config/site.ts`
- [ ] Real **year founded** and **stats** (years, events, families)
- [ ] **Instagram / Facebook / YouTube** links (links left empty are hidden)
- [ ] **Your own photos** instead of the Unsplash placeholders. Showing stock photos as your own work would mislead customers.
- [ ] **Genuine client reviews** (with permission) in `src/data/content.ts`
- [ ] Check the **About** story
- [ ] Have a native speaker **proofread the Malayalam** (`src/i18n/dictionaries/ml.ts` and the `ml:` text in `src/data/`)
- [ ] Set up **enquiry delivery** (Resend and/or Google Sheets)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live domain
- [ ] Admin portal: set `ADMIN_PASSWORD`, and a Turso database (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`)
- [ ] Confirm the **"at a glance" facts** in `services.ts`, then set `confirmed.facts` to `true` in `site.ts`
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
│  ├─ sitemap.ts robots.ts manifest.ts icon.svg apple-icon.png
│  └─ globals.css            # Design tokens, type scale & utilities
├─ i18n/                     # Languages, dictionaries (en.ts, ml.ts) and helpers
├─ components/
│  ├─ layout/                # Header, footer, mobile action bar, floating buttons
│  ├─ sections/              # Page sections (hero, estimator, map…)
│  ├─ gallery/               # Gallery grid + lightbox
│  ├─ forms/                 # Enquiry form
│  ├─ admin/                 # Admin shell, forms and building blocks
│  └─ ui/                    # Buttons, motion helpers, icons, logo…
├─ config/site.ts            # ← Business details (edit me)
├─ data/                     # ← Content (edit me)
└─ lib/
   ├─ admin/                 # Business rules, permissions, bills, reports, sign-in
   ├─ db/client.ts           # Database connection and tables
   └─ …                      # Validation, SEO, dates, smooth scroll, utils
```

---

Placeholder photography from [Unsplash](https://unsplash.com) (free to use under the Unsplash License).
