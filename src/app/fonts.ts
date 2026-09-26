import { Cormorant_Garamond, Manrope, Noto_Sans_Malayalam, Noto_Serif_Malayalam } from "next/font/google";

/* Shared by the website, the admin portal and the 404 page. */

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

export const fontVariables = `${display.variable} ${sans.variable} ${serifMl.variable} ${sansMl.variable}`;
