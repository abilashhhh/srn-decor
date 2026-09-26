import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";

export const metadata: Metadata = {
  title: { default: "Admin | SRN Decorations", template: "%s · SRN Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1b1815", colorScheme: "light" };

/** The admin portal has its own root layout: no website header, footer or language switch. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en-IN" className={`${fontVariables} antialiased`}>
      <body className="bg-ivory text-ink before:hidden">{children}</body>
    </html>
  );
}
