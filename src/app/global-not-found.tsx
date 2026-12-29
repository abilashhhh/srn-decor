import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { fontVariables } from "./fonts";
import { siteConfig } from "@/config/site";
import { en } from "@/i18n/dictionaries/en";
import { ml } from "@/i18n/dictionaries/ml";
import { Logo } from "@/components/ui/logo";
import { ThemeScript } from "@/components/ui/theme";
import { buttonClass } from "@/components/ui/button";

/*
 * The 404 page for any address that doesn't exist. It renders outside
 * the normal layout (the root layout lives in app/[lang]), so it carries
 * its own fonts and speaks both languages.
 */

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: `404 — ${en.meta.notFound} | SRN Decorations`,
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-IN" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <body>
        <ThemeScript />
        <main className="flex min-h-svh flex-col items-center justify-center px-5 py-16 text-center">
          <Link href="/" aria-label={en.common.homeLabel}>
            <Logo tagline={en.common.logoTagline} />
          </Link>
          <p className="mt-14 font-display text-[clamp(6rem,18vw,11rem)] leading-none text-brand">404</p>
          <h1 className="t-h2 mx-auto mt-8 max-w-2xl text-balance text-fg">{en.notFound.title}</h1>
          <p className="mx-auto mt-4 max-w-md text-fg-2">{en.notFound.body}</p>
          <p lang="ml" className="mx-auto mt-6 max-w-md font-display text-lg text-brand">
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
