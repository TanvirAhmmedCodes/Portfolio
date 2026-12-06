import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { personal, seo } from "@/lib/config";
import ThemeProvider from "@/components/ThemeProvider";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://tanvirahmmed.codes";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08090B" },
    { media: "(prefers-color-scheme: light)", color: "#F4F7FB" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: seo.title,
    template: `%s | ${personal.brand}`,
  },
  description: seo.description,
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  authors: [{ name: personal.name, url: SITE_URL }],
  creator: personal.name,
  publisher: personal.name,
  keywords: [
    "MD Tanvir Ahmmed",
    "TANVIR",
    "CSE Engineer Portfolio",
    "Computer Science and Engineering",
    "BUBT",
    "Software Engineer",
    "Artificial Intelligence",
    "Machine Learning",
    "Next.js",
    "TypeScript",
    "Dhaka",
    "Bangladesh",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: seo.title,
    description: seo.description,
    url: SITE_URL,
    type: "website",
    locale: "en_US",
    siteName: personal.name,
    images: [
      {
        url: "/tanvir-hero.jpg",
        width: 2048,
        height: 1144,
        alt: `${personal.name} - CSE Engineering Portfolio`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
    images: ["/tanvir-hero.jpg"],
    creator: "@Tanviir_Ahmmed",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: personal.name,
    alternateName: personal.brand,
    url: SITE_URL,
    image: `${SITE_URL}/tanvir-hero.jpg`,
    jobTitle: personal.title,
    description: personal.shortBio,
    email: `mailto:${personal.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mirpur, Dhaka",
      addressCountry: "BD",
    },
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: personal.university,
    },
    sameAs: [
      personal.social.github,
      personal.social.linkedin,
      personal.social.x,
      personal.social.facebook,
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} ${playfair.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#08090B] text-[#F2F1ED] font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#00D9FF] focus:text-[#08090B] focus:font-mono focus:text-xs focus:font-bold"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
