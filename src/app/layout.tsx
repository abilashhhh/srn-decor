import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Noto_Serif_Malayalam } from "next/font/google";
import { Toaster } from "sonner";
import "lenis/dist/lenis.css";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { JsonLd, localBusinessJsonLd } from "@/lib/seo";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CursorGlow, FloatingActions, Preloader, ScrollProgress, SmoothScroll } from "@/components/layout/chrome";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const malayalam = Noto_Serif_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "600"],
  variable: "--font-noto-ml",
  display: "swap",
  preload: false,
});

const title = `${siteConfig.name} — Event Management & Decorations in Palakkad, Kerala`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "event management Palakkad",
    "wedding decoration Palakkad",
    "event decorators Kerala",
    "stage decoration Palakkad",
    "mandapam decoration",
    "birthday decoration Palakkad",
    "reception decoration",
    "haldi decoration",
    "baby shower decoration",
    "corporate event management Palakkad",
    "Onam pookalam",
    "Gruhapravesham decoration",
    "SRN Decorations",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  category: "Event Management",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: true, email: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#0b0908",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable} ${malayalam.variable} antialiased`}>
      <body>
        <a
          href="#main"
          className="sr-only rounded-full bg-gold-300 px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-110"
        >
          Skip to content
        </a>
        <Preloader />
        <SmoothScroll />
        <ScrollProgress />
        <CursorGlow />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <FloatingActions />
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            style: {
              background: "var(--color-ink-3)",
              border: "1px solid rgb(220 178 92 / 0.3)",
              color: "var(--color-ivory)",
            },
          }}
        />
        <JsonLd data={localBusinessJsonLd()} />
      </body>
    </html>
  );
}
