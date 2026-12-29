import { Cormorant_Garamond, Manrope, Noto_Sans_Malayalam, Noto_Serif_Malayalam } from "next/font/google";

/*
 * Shared by the website, the admin portal and the 404 page.
 *
 * Headings are a serif in both scripts (Cormorant Garamond with Noto Serif
 * Malayalam); everything else is a clean sans (Manrope with Noto Sans
 * Malayalam), so either language uses just two families.
 */

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

// Malayalam glyphs fall back to these (see --font-sans / --font-display in globals.css).
const displayMl = Noto_Serif_Malayalam({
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

export const fontVariables = `${display.variable} ${sans.variable} ${displayMl.variable} ${sansMl.variable}`;
