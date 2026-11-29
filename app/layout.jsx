import "./globals.css";

const SITE = "https://kitdetective.vercel.app";

export const viewport = {
  themeColor: "#0b0d10",
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Kit Detective — guess the football kit and season",
    template: "%s · Kit Detective",
  },
  description:
    "A daily football kit puzzle. One cropped shirt, six guesses: name the club and the season. Free, no sign-up, new kit every day at 00:00 UTC.",
  applicationName: "Kit Detective",
  keywords: [
    "football kit game",
    "daily football puzzle",
    "guess the kit",
    "football quiz",
    "kit detective",
    "football shirts",
  ],
  authors: [{ name: "TacticPulse" }],
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Kit Detective — guess the football kit and season",
    description:
      "One cropped shirt. Six guesses. Name the club and the season. A new football kit puzzle every day.",
    url: SITE,
    siteName: "Kit Detective",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Kit Detective" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kit Detective — guess the football kit and season",
    description: "One cropped shirt. Six guesses. Name the club and the season.",
    images: ["/og.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png" }],
  },
  alternates: { canonical: SITE },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Kit Detective",
  url: SITE,
  applicationCategory: "GameApplication",
  operatingSystem: "Any",
  description:
    "A daily football kit puzzle: guess the club and the season from a cropped shirt.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: "TacticPulse", url: "https://tacticpulse.vercel.app" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
