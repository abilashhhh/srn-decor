import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { ThemeScript } from "@/components/ui/theme";
import { AdminProvider } from "@/components/admin/i18n";
import { currentBiz, currentUser, screenPrefs } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: { default: "SRN Admin", template: "%s · SRN Admin" },
  manifest: "/admin/app.webmanifest",
  appleWebApp: { capable: true, title: "SRN Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#1b211f" }], interactiveWidget: "resizes-content" };

/** The admin portal has its own root layout: its language, text size and colours come from the person signed in. */
export default async function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  const user = await currentUser();
  const { lang, fontSize } = user ?? (await screenPrefs());
  const biz = user ? await currentBiz(user) : "decor";
  return (
    <html lang={lang === "ml" ? "ml-IN" : "en-IN"} data-size={fontSize} data-biz={biz} className={`admin ${fontVariables} antialiased`} suppressHydrationWarning>
      <body className="bg-page text-fg before:hidden">
        <ThemeScript />
        <AdminProvider lang={lang} biz={biz}>{children}</AdminProvider>
      </body>
    </html>
  );
}
