import type { Metadata } from "next";
import Script from "next/script";
// @ts-ignore - CSS import
import "./globals.css";
import "@/styles/scroll-restoration.css";
import ClientBody from "@/components/ClientBody";
import AutoRefreshWidget from "@/components/AutoRefreshWidget";
import ScrollRestoration from "@/components/ScrollRestoration";

export const metadata: Metadata = {
  title: {
    default: "Pavira Signature | Premium Home Decor by Punit Creation",
    template: "%s | Pavira Signature",
  },
  description: "Transform your home into a luxury space with Pavira Signature's premium home decor collections, hand-crafted clocks, metal wall art, panels, and scented candles.",
  keywords: [
    "Pavira Signature",
    "Punit Creation",
    "Premium Home Decor",
    "Luxury Home Decor",
    "Metal Wall Art",
    "Decorative Clocks",
    "Wall Panels",
    "Scented Candles",
    "Luxury Living",
    "Handmade Decor India"
  ],
  authors: [{ name: "Punit Creation" }],
  creator: "Punit Creation",
  publisher: "Punit Creation",
  metadataBase: new URL("https://pavirasignature.in"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://pavirasignature.in",
    title: "Pavira Signature | Premium Home Decor by Punit Creation",
    description: "Transform your home into a luxury space with Pavira Signature's premium home decor collections, hand-crafted clocks, metal wall art, panels, and scented candles.",
    siteName: "Pavira Signature",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "Pavira Signature - Premium Home Decor Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pavira Signature | Premium Home Decor by Punit Creation",
    description: "Transform your home into a luxury space with Pavira Signature's premium home decor collections.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "Cc5pqPKCfmxHR8g6tTHYHk2n9cocDNGew32erZ5kgRY",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preconnect"
          href="https://rpyviraphzesrexovccp.supabase.co"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://rpyviraphzesrexovccp.supabase.co"
        />
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://res.cloudinary.com"
        />
        <link
          rel="preload"
          href="/fonts/nunito-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/cormorant-garamond-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="alternate"
          type="text/markdown"
          href="/llms.txt"
          title="Pavira Signature AI Knowledge Summary"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["Organization", "HomeGoodsStore"],
              "@id": "https://pavirasignature.in/#organization",
              name: "Pavira Signature",
              legalName: "Punit Creation",
              url: "https://pavirasignature.in",
              logo: "https://pavirasignature.in/logo.png",
              image: "https://pavirasignature.in/logo.png",
              description: "Luxury handcrafted architectural wall decor designed and manufactured in-house in Ahmedabad, India — silent sweep wall clocks, layered metal wall art, 9-layer 3D birch mandalas, CNC-carved panels, luxury scented candles, and bespoke main door grills.",
              email: "care@pavirasignature.in",
              telephone: "+91-84878-16296",
              priceRange: "₹1,499 - ₹25,000+",
              currenciesAccepted: "INR",
              areaServed: {
                "@type": "Country",
                name: "India",
              },
              knowsAbout: [
                "Architectural Wall Decor",
                "Brushed Gold Metal Wall Art",
                "Silent Sweep Wall Clocks",
                "3D Layered Birch Wood Mandalas",
                "CNC Carved 3D MDF Wall Panels",
                "Bespoke Hospitality & Commercial Wall Art",
              ],
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+91-84878-16296",
                email: "care@pavirasignature.in",
                contactType: "Customer Support",
                areaServed: "IN",
                availableLanguage: ["en", "hi", "gu"],
              },
              address: {
                "@type": "PostalAddress",
                streetAddress: "A-47, Nilkanth Arcade Estate, Kathwada",
                addressLocality: "Ahmedabad",
                addressRegion: "Gujarat",
                postalCode: "382430",
                addressCountry: "IN",
              },
              sameAs: [
                "https://www.instagram.com/pavirasignature",
                "https://www.facebook.com/pavirasignature",
              ],
            }),
          }}
        />
        {/* Google Analytics 4 */}
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID || 'G-XXXXXXXXXX'}`}
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${process.env.NEXT_PUBLIC_GA_ID || 'G-XXXXXXXXXX'}');
            `,
          }}
        />

      </head>
      <body
        className="bg-background text-foreground font-sans antialiased overflow-x-hidden selection:bg-accent selection:text-accent-foreground"
        suppressHydrationWarning
      >
        <ScrollRestoration />
        <ClientBody>{children}</ClientBody>
        <AutoRefreshWidget />

      </body>
    </html>
  );
}
