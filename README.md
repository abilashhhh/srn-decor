# SRN Decorations — Website

A fast, animated website for **SRN Decorations**, an event management and decoration company based in **Palakkad, Kerala**.

Built with **Next.js 16**, **React 19**, **TypeScript** and **Tailwind CSS 4**, with Motion for animation and Lenis for smooth scrolling.

---

## Features

**Pages**

| Route | What's there |
| --- | --- |
| `/` | Home: hero, about and stats, services, why us, process, budget estimator, gallery, testimonials, service areas, FAQ, call to action |
| `/services` | All services |
| `/services/[slug]` | One page per service (8 total), each with "what's included", starting price and a photo gallery |
| `/gallery` | Filterable photo gallery with a full-screen lightbox |
| `/contact` | Enquiry form, contact cards and an embedded Google Map |
| 404 | A branded "page not found" page |

**Interactive features**

- **Budget estimator.** Visitors choose the event type, number of guests, décor style and add-ons, and see a live price range. They can send it straight to WhatsApp or carry it into the contact form.
- **Quick availability check** in the hero section. It opens WhatsApp with the event, date and guest count already filled in.
- **Enquiry form.** It validates input in the browser and again on the server, blocks spam with a hidden honeypot field and per-device rate limiting, and delivers by email and/or webhook. A "Send via WhatsApp" fallback is always available.
- **Gallery lightbox** with swipe, keyboard navigation (← → Esc) and category filters.
- **Visual effects:** gold "fairy light" particle canvas, 3D tilt cards, magnetic buttons, word-by-word text reveals, scroll-linked parallax and a scroll-drawn process timeline.
- **Site-wide extras:** a preloader (once per visit), a custom cursor glow, a scroll-progress bar, and floating WhatsApp, call and back-to-top buttons.
- **Kerala touches:** Malayalam taglines (Noto Serif Malayalam), a kasavu gold-border motif, and a radar-style map of Palakkad service areas plotted by their real direction.

**SEO and quality**

- Metadata and Open Graph tags on every page, plus an auto-generated social-share image.
- Structured data for Google: `LocalBusiness`, `FAQPage`, `Service` and `BreadcrumbList`.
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
| Phone, WhatsApp, email, address, hours, social links, stats, year founded | `src/config/site.ts` |
| Services: text, prices, photos, what's included | `src/data/services.ts` |
| Gallery photos and categories | `src/data/gallery.ts` |
| Testimonials, FAQs, service areas, process steps, "why us", about text | `src/data/content.ts` |
| Budget-estimator prices | `src/data/estimator.ts` |
| Colours and fonts | `src/app/globals.css` (the `@theme` block) and `src/app/layout.tsx` |

### Using your own photos

The site currently uses free Unsplash stock photos as **placeholders**. To use real photos of SRN's work:

1. Put the photos in `public/gallery/`, for example `public/gallery/wedding-01.jpg`. Keep each under about 3 MB; 2000px wide is plenty.
2. In `src/data/gallery.ts`, set `id` to the path, e.g. `id: "/gallery/wedding-01.jpg"`, and write a short description in `alt`.
3. For service pages and other sections that use Unsplash ids through `unsplash("…")`, replace those with your own paths. Unsplash ids appear in `services.ts`, `hero.tsx`, `about.tsx`, `why-us.tsx`, `cta.tsx` and the page headers.
4. Once no Unsplash photos remain, you can delete `remotePatterns` from `next.config.ts`.

---

## Receiving enquiries

The contact form posts to `/api/enquiry`. Copy `.env.example` to `.env.local` and set up **at least one** of these:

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

During local development, enquiries are also printed to the terminal. In production, if nothing is configured, the form shows an error and offers WhatsApp instead, so leads are never silently lost.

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

Replace everything marked `TODO` in the code:

- [ ] Real **phone**, **WhatsApp number**, **email** and **address** in `src/config/site.ts`
- [ ] Real **year founded** and **stats** (years, events, families)
- [ ] **Instagram / Facebook / YouTube** links (links left empty are hidden)
- [ ] **Your own photos** instead of the Unsplash placeholders. Showing stock photos as your own work would mislead customers.
- [ ] **Genuine client testimonials** (with permission) instead of the samples in `src/data/content.ts`
- [ ] Real **starting prices** in `services.ts` and **estimator prices** in `estimator.ts`
- [ ] Check the **About** story and **FAQ** answers (especially payment terms)
- [ ] Set up **enquiry delivery** (Resend and/or Google Sheets)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live domain

---

## Project structure

```
src/
├─ app/                      # Routes (Next.js App Router)
│  ├─ page.tsx               # Home
│  ├─ services/              # /services and /services/[slug]
│  ├─ gallery/  contact/     # /gallery, /contact
│  ├─ api/enquiry/route.ts   # Enquiry form backend
│  ├─ layout.tsx             # Fonts, metadata, header/footer, global UI
│  ├─ opengraph-image.tsx    # Auto-generated social share image
│  ├─ sitemap.ts robots.ts manifest.ts icon.svg apple-icon.tsx
│  └─ globals.css            # Design tokens & utilities
├─ components/
│  ├─ layout/                # Header, footer, preloader, cursor, floating buttons
│  ├─ sections/              # Page sections (hero, estimator, FAQ…)
│  ├─ gallery/               # Gallery grid + lightbox
│  ├─ forms/                 # Enquiry form
│  └─ ui/                    # Buttons, motion helpers, icons, logo…
├─ config/site.ts            # ← Business details (edit me)
├─ data/                     # ← Content (edit me)
└─ lib/                      # Helpers: validation, SEO, smooth scroll, utils
```

---

Placeholder photography from [Unsplash](https://unsplash.com) (free to use under the Unsplash License).
