import type { Metadata } from "next"

import { fontVariables } from "@/lib/fonts"
import { site } from "@/lib/site"

import "./globals.css"

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: site.name,
      url: site.url,
      description: site.description,
    },
    {
      "@type": "SoftwareApplication",
      name: site.name,
      url: site.url,
      description: site.description,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      license: "https://opensource.org/licenses/MIT",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, React components you own`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Forma UI",
    "React components",
    "shadcn/ui",
    "shadcn registry",
    "Tailwind CSS",
    "glassmorphism",
    "UI library",
    "Radix UI",
    "Next.js components",
    "open-source UI",
    "React hooks",
    "UI blocks",
  ],
  authors: [{ name: "Devro Tech", url: site.url }],
  creator: "Devro Tech",
  publisher: "Devro Tech",
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: site.url,
    siteName: site.name,
    title: `${site.name}, React components you own`,
    description: site.description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${site.name} — Glass, motion and form for React`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}, React components you own`,
    description: site.description,
    images: ["/og.png"],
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
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  )
}
