import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getFaqs, getServiceAreas } from "@/data/content";
import { getServices, type Service } from "@/data/services";
import { defaultLocale, htmlLang, localizePath, locales, ogLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { absoluteUrl, unsplash } from "@/lib/utils";

const businessId = absoluteUrl("/#business");

/** The generated share card (app/opengraph-image.tsx), used unless a page sets its own. */
export const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: siteConfig.name };

/** Canonical URL plus hreflang links to the same page in every language. */
export function languageAlternates(locale: Locale, path: string): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = Object.fromEntries(
    locales.map((l) => [htmlLang[l], localizePath(l, path)]),
  );
  languages["x-default"] = localizePath(defaultLocale, path);
  return { canonical: localizePath(locale, path), languages };
}

/** Title, description, canonical/hreflang and Open Graph for one page. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title?: string;
  description: string;
}): Metadata {
  return {
    // Omitted (not `undefined`) on the home page, so the layout's default title applies.
    ...(title && { title }),
    description,
    alternates: languageAlternates(locale, path),
    openGraph: {
      type: "website",
      locale: ogLocale[locale],
      url: localizePath(locale, path),
      siteName: siteConfig.name,
      title: title ? `${title} | ${siteConfig.name}` : getDictionary(locale).meta.siteTitle,
      description,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", images: [shareImage.url] },
  };
}

/** schema.org LocalBusiness — helps Google show the business in local results. */
export function localBusinessJsonLd(locale: Locale) {
  const { address, geo, hours, socials } = siteConfig;
  const dict = getDictionary(locale);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": businessId,
    name: siteConfig.name,
    alternateName: "SRN Event Management",
    description: dict.meta.description,
    slogan: siteConfig.tagline,
    url: absoluteUrl(localizePath(locale, "/")),
    inLanguage: htmlLang[locale],
    telephone: siteConfig.phone || undefined,
    email: siteConfig.email || undefined,
    image: absoluteUrl("/opengraph-image"),
    logo: absoluteUrl("/icon.svg"),
    hasMap: siteConfig.mapUrl,
    foundingDate: siteConfig.foundedYear ? String(siteConfig.foundedYear) : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street || undefined,
      addressLocality: address.locality,
      addressRegion: address.region,
      postalCode: address.postalCode,
      addressCountry: address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: geo.lat, longitude: geo.lng },
    areaServed: getServiceAreas(locale).map((name) => ({ "@type": "Place", name })),
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: hours.days,
      opens: hours.opens,
      closes: hours.closes,
    },
    sameAs: Object.values(socials).filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: dict.meta.services.title,
      itemListElement: getServices(locale).map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, url: absoluteUrl(localizePath(locale, `/services/${s.slug}`)) },
        ...(siteConfig.confirmed.prices && {
          priceSpecification: { "@type": "PriceSpecification", priceCurrency: "INR", minPrice: s.startingFrom },
        }),
      })),
    },
  };
}

export function faqJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: htmlLang[locale],
    mainEntity: getFaqs(locale).map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function serviceJsonLd(service: Service, locale: Locale) {
  const path = localizePath(locale, `/services/${service.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: service.title,
    description: service.description,
    inLanguage: htmlLang[locale],
    image: unsplash(service.image, 1200),
    url: absoluteUrl(path),
    provider: { "@id": businessId },
    areaServed: getServiceAreas(locale).map((name) => ({ "@type": "Place", name })),
    ...(siteConfig.confirmed.prices && {
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: service.startingFrom,
        description: "Starting price. The final quote depends on requirements.",
      },
    }),
  };
}

/** Breadcrumb trail; `path`s are unprefixed and localized here. */
export function breadcrumbJsonLd(locale: Locale, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(localizePath(locale, item.path)),
    })),
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so the JSON can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
