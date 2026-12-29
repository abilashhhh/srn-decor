import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import "lenis/dist/lenis.css";
import "../globals.css";
import { fontVariables } from "../fonts";
import { siteConfig } from "@/config/site";
import { htmlLang, isLocale, locales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { I18nProvider } from "@/i18n/client";
import { JsonLd, localBusinessJsonLd, shareImage } from "@/lib/seo";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FloatingActions, SmoothScroll } from "@/components/layout/chrome";
import { ThemeScript } from "@/components/ui/theme";
import { MotionProvider } from "@/components/ui/motion";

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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#111714" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html
      lang={htmlLang[lang]}
      className={`${fontVariables} antialiased`}
      suppressHydrationWarning
    >
      <body>
        <ThemeScript />
        <I18nProvider locale={lang} dict={dict}>
          <MotionProvider>
            <a
              href="#main"
              className="sr-only bg-brand px-5 py-3 font-medium text-on-brand focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-110"
            >
              {dict.common.skipToContent}
            </a>
            <SmoothScroll />
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <FloatingActions />
            <Toaster
              theme="light"
              position="top-center"
              toastOptions={{
                style: {
                  background: "var(--surface)",
                  border: "1px solid var(--hair)",
                  borderRadius: 16,
                  color: "var(--fg)",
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
