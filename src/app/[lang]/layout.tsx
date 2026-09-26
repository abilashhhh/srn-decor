import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Cormorant_Garamond, Manrope, Noto_Sans_Malayalam, Noto_Serif_Malayalam } from "next/font/google";
import { Toaster } from "sonner";
import "lenis/dist/lenis.css";
import "../globals.css";
import { siteConfig } from "@/config/site";
import { htmlLang, isLocale, locales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { I18nProvider } from "@/i18n/client";
import { JsonLd, localBusinessJsonLd, shareImage } from "@/lib/seo";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FloatingActions, ScrollProgress, SmoothScroll } from "@/components/layout/chrome";
import { MotionProvider } from "@/components/ui/motion";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

// Malayalam glyphs fall back to these (see --font-sans / --font-display in globals.css).
const serifMl = Noto_Serif_Malayalam({
  subsets: ["malayalam"],
  variable: "--font-noto-serif-ml",
  display: "swap",
  preload: false,
});

const sansMl = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  variable: "--font-noto-sans-ml",
  display: "swap",
  preload: false,
});

/** Only /en (served at plain URLs) and /ml exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);

  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: meta.siteTitle, template: `%s | ${siteConfig.name}` },
    description: meta.description,
    applicationName: siteConfig.name,
    keywords: meta.keywords,
    authors: [{ name: siteConfig.name }],
    creator: siteConfig.name,
    category: "Event Management",
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      siteName: siteConfig.name,
      title: meta.siteTitle,
      description: meta.description,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title: meta.siteTitle, description: meta.description, images: [shareImage.url] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
    formatDetection: { telephone: true, email: true, address: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f2e9",
  colorScheme: "light",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html
      lang={htmlLang[lang]}
      className={`${display.variable} ${sans.variable} ${serifMl.variable} ${sansMl.variable} antialiased`}
    >
      <body>
        <I18nProvider locale={lang} dict={dict}>
          <MotionProvider>
            <a
              href="#main"
              className="sr-only bg-ink px-5 py-3 font-semibold text-ivory focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-110"
            >
              {dict.common.skipToContent}
            </a>
            <SmoothScroll />
            <ScrollProgress />
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <FloatingActions />
            <Toaster
              theme="light"
              position="top-center"
              toastOptions={{
                style: {
                  background: "var(--color-paper)",
                  border: "1px solid var(--color-line)",
                  borderRadius: 0,
                  color: "var(--color-ink)",
                  fontFamily: "var(--font-sans)",
                },
              }}
            />
          </MotionProvider>
        </I18nProvider>
        <JsonLd data={localBusinessJsonLd(lang)} />
      </body>
    </html>
  );
}
