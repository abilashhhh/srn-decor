import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { ThemeScript } from "@/components/ui/theme";

export const metadata: Metadata = {
  title: { default: "Admin | SRN Decorations", template: "%s · SRN Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#173c32" };

/** The admin portal has its own root layout: no website header, footer or language switch. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en-IN" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <body className="bg-page text-fg before:hidden">
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
