import localFont from "next/font/local";
import { Cormorant_Garamond, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

// Main typeface: navigation, labels, buttons and the hero (matches Figma).
const mangabird = localFont({
  src: [
    { path: "../fonts/mangabirdsans-thin.woff2", weight: "200", style: "normal" },
    { path: "../fonts/mangabirdsans-regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/mangabirdsans-bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mangabird",
  display: "swap",
  preload: true,
});

// Body copy, figures and card text (`font-body`), as used in the Figma file.
// Open Font License; downloaded at build time and served from this site.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter-face",
  display: "swap",
});

// Old-style serif numerals for the principles list (`font-serif`).
// Open Font License; not preloaded as it only appears further down the page.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cormorant-face",
  display: "swap",
  preload: false,
});

// Arabic for the chat assistant (`font-arabic`). Open Font License; not preloaded, so it is
// only downloaded when a visitor switches the chat to Arabic.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500"],
  variable: "--font-arabic-face",
  display: "swap",
  preload: false,
});

// Script face for the "Boutique Living" style headings (`font-script`).
const andasia = localFont({
  src: "../fonts/Andasia.woff2",
  variable: "--font-andasia-face",
  display: "swap",
  preload: true,
});

// Secondary script face, available as the `font-perfecto` utility.
// Not preloaded: the browser only downloads it once something uses it.
const perfecto = localFont({
  src: "../fonts/PerfectoCalligraphy.woff2",
  variable: "--font-perfecto-face",
  display: "swap",
  preload: false,
});

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  // Private site: not to be listed by search engines or used by AI tools.
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    googleBot: { index: false, follow: false, noimageindex: true, "max-snippet": 0, "max-image-preview": "none" },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
};

export const viewport = {
  themeColor: "#0b2017",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${mangabird.variable} ${inter.variable} ${cormorant.variable} ${plexArabic.variable} ${andasia.variable} ${perfecto.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Keyboard and screen reader users can jump past the header; shows only on focus. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-gold focus:px-5 focus:py-3 focus:font-body focus:text-[10px] focus:uppercase focus:tracking-[0.2em] focus:text-forest"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
