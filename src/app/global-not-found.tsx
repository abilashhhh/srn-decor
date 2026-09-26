import type { Metadata } from "next";
import Link from "next/link";
import { Cormorant_Garamond, Manrope, Noto_Sans_Malayalam, Noto_Serif_Malayalam } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { en } from "@/i18n/dictionaries/en";
import { ml } from "@/i18n/dictionaries/ml";
import { Logo } from "@/components/ui/logo";
import { buttonClass } from "@/components/ui/button";

/*
 * The 404 page for any address that doesn't exist. It renders outside
 * the normal layout (the root layout lives in app/[lang]), so it carries
 * its own fonts and speaks both languages.
 */

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const serifMl = Noto_Serif_Malayalam({ subsets: ["malayalam"], variable: "--font-noto-serif-ml", preload: false });
const sansMl = Noto_Sans_Malayalam({ subsets: ["malayalam"], variable: "--font-noto-sans-ml", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: `404 — ${en.meta.notFound} | SRN Decorations`,
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable} ${serifMl.variable} ${sansMl.variable} antialiased`}>
      <body>
        <main className="flex min-h-svh flex-col items-center justify-center px-5 py-16 text-center">
          <Link href="/" aria-label={en.common.homeLabel}>
            <Logo tagline={en.common.logoTagline} />
          </Link>
          <p className="mt-14 font-display text-[clamp(6rem,22vw,13rem)] leading-none text-gold-deep italic">404</p>
          <div className="kasavu mx-auto mt-2 w-24 text-gold" aria-hidden />
          <h1 className="t-h2 mx-auto mt-8 max-w-2xl text-balance text-ink">{en.notFound.title}</h1>
          <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">{en.notFound.body}</p>
          <p lang="ml" className="mx-auto mt-6 max-w-md font-display text-lg leading-relaxed text-gold-deep">
            {ml.notFound.title}
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className={buttonClass({ size: "lg" })}>
              {en.notFound.back}
            </Link>
            <Link href="/ml" lang="ml" className={buttonClass({ variant: "outline", size: "lg" })}>
              {ml.notFound.back}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
