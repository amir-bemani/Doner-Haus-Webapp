import type { Metadata } from "next";
import { Outfit, Syncopate } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CustomCursor } from "@/components/CustomCursor";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Preloader } from "@/components/Preloader";
import { QueryProvider } from "@/providers/QueryProvider";
import { Toaster } from "@/components/ui/sonner";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

const syncopate = Syncopate({
  variable: "--font-syncopate",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "DÖNERHAUS | Masterpiece of Taste",
  description: "Premium Döner Experience in Nürnberg. Neudefinition der deutsch-türkischen Street-Food-Kultur.",
  manifest: "/manifest.json",
  themeColor: "#FFC107",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": "DÖNERHAUS",
    "image": "https://donerhaus.de/og-image.jpg",
    "servesCuisine": "Turkish, Fast Food",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Nürnberger Straße 1",
      "addressLocality": "Nürnberg",
      "postalCode": "90402",
      "addressCountry": "DE"
    },
    "priceRange": "€€",
    "telephone": "+49123456789"
  };

  return (
    <html lang="de" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${outfit.variable} ${syncopate.variable} antialiased bg-obsidian-base text-white font-sans overflow-x-hidden`}
      >
        <QueryProvider>
          <Preloader />
          <SmoothScroll>
            <NoiseOverlay />
            <CustomCursor />
            <Navbar />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
          </SmoothScroll>
        </QueryProvider>
        <Toaster />
      </body>
    </html>
  );
}
