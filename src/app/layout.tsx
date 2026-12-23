import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Oswald } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Loader } from "@/components/common/Loader";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { AmbientBackground } from "@/components/animations/BackgroundFX";
import { BUSINESS, MAP_DIRECTIONS } from "@/data/business";
import { getSiteOrigin } from "@/lib/seo";

const display = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const siteOrigin = getSiteOrigin();

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: "Chamunda Head Reparing | Car & Diesel Engine Head Repair and Sales – Gondal, Rajkot",
    template: "%s | Chamunda Head Reparing",
  },
  description:
    "Chamunda Head Reparing (25+ years experience), Opposite Bus Stand, Gondal, Rajkot, Gujarat. Precision car and diesel cylinder head repair, reconditioning, resurfacing, pressure testing and engine head sales. Call 9825035374.",
  applicationName: BUSINESS.name,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Chamunda Head",
  },
  keywords: [
    "Chamunda Head Reparing",
    "Chamunda Head Repairing",
    "Chamunda Head Repairing Gondal",
    "Chamunda Engine Head Gondal",
    "engine head repair Gondal",
    "cylinder head repair Rajkot",
    "diesel engine head repair Gujarat",
    "car engine head repair",
    "cylinder head resurfacing Gondal",
    "engine head pressure testing",
    "reconditioned cylinder head",
    "diesel cylinder head sales Gujarat",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      "_Qcd2aRihY5nvEoWEu-MCn9VlujsuzAEL6jIAvqMTiI",
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : undefined,
  },
  openGraph: {
    title: "Chamunda Head Reparing – Precision Repair. Perfect Performance.",
    description: BUSINESS.support,
    url: siteOrigin,
    siteName: BUSINESS.name,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/hero-head.jpg",
        alt: "Chamunda Head Reparing – Car & Diesel Engine Head Repair Workshop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chamunda Head Reparing | Gondal, Rajkot",
    description: BUSINESS.support,
    images: ["/images/hero-head.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#08090B", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AutoRepair",
      "@id": `${siteOrigin}/#business`,
      name: BUSINESS.name,
      alternateName: ["Chamunda Head Repairing", "Chamunda Auto Engine Head Gondal"],
      description:
        "25+ years of precision car and diesel cylinder head repair, pressure testing, resurfacing, valve seat cutting, reconditioning, and sales in Gondal, Rajkot, Gujarat.",
      url: siteOrigin,
      telephone: "+919825035374",
      image: `${siteOrigin}/images/hero-head.jpg`,
      logo: `${siteOrigin}/icon-512.png`,
      priceRange: "₹₹",
      hasMap: MAP_DIRECTIONS,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Opposite Bus Stand",
        addressLocality: "Gondal",
        addressRegion: "Gujarat",
        postalCode: "360311",
        addressCountry: "IN",
      },
      areaServed: ["Gondal", "Rajkot", "Jetpur", "Junagadh", "Jamnagar", "Morbi", "Gujarat"],
      sameAs: [BUSINESS.whatsapp],
    },
    {
      "@type": "WebSite",
      "@id": `${siteOrigin}/#website`,
      url: siteOrigin,
      name: BUSINESS.name,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteOrigin}/products?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-ink text-white antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:bg-accent focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <Providers>
          <Loader />
          <AmbientBackground />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <FloatingActions />
        </Providers>
      </body>
    </html>
  );
}
