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
import { BUSINESS } from "@/data/business";

const display = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://chamunda-head-reparing.vercel.app",
  ),
  title: {
    default: "Chamunda Head Reparing | Car & Diesel Engine Head Repair and Sales – Gondal, Rajkot",
    template: "%s | Chamunda Head Reparing",
  },
  description:
    "Chamunda Head Reparing, Opposite Bus Stand, Gondal, Rajkot, Gujarat. 25+ years experience in car and diesel engine head repair, reconditioning, restoration and sales. Call 9825035374.",
  keywords: ["engine head repair", "cylinder head repair", "diesel engine head", "car engine head", "Gondal", "Rajkot", "Gujarat"],
  openGraph: {
    title: "Chamunda Head Reparing – Precision Repair. Perfect Performance.",
    description: BUSINESS.support,
    type: "website",
    locale: "en_IN",
    images: ["/images/hero-head.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#08090B", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: BUSINESS.name,
  telephone: "+919825035374",
  address: { "@type": "PostalAddress", streetAddress: "Opposite Bus Stand", addressLocality: "Gondal", addressRegion: "Gujarat", addressCountry: "IN" },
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
