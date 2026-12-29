import { Anek_Latin, Anek_Malayalam, Manjari, Rosarivo } from "next/font/google";

/*
 * Shared by the website, the admin portal and the 404 page.
 *
 * Text is set in Anek, one family drawn for both scripts, so English and
 * Malayalam sit together naturally. Headings use Rosarivo for Latin and
 * the soft, rounded Manjari for Malayalam.
 */

const display = Rosarivo({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-rosarivo",
  display: "swap",
});

const sans = Anek_Latin({
  subsets: ["latin"],
  variable: "--font-anek-latin",
  display: "swap",
});

// Malayalam glyphs fall back to these (see --font-sans / --font-display in globals.css).
const displayMl = Manjari({
  subsets: ["malayalam"],
  weight: ["400", "700"],
  variable: "--font-manjari",
  display: "swap",
  preload: false,
});

const sansMl = Anek_Malayalam({
  subsets: ["malayalam"],
  variable: "--font-anek-ml",
  display: "swap",
  preload: false,
});

export const fontVariables = `${display.variable} ${sans.variable} ${displayMl.variable} ${sansMl.variable}`;
