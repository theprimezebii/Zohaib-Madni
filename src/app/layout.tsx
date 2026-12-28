import { ThemeProvider } from "@/components/shared/ThemeProvider";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./eid-themes.css";
import { SITE_CONFIG } from "@/lib/config/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  alternates: {
    canonical: "./",
  },
  verification: {
    google: "z5LGhr-sHT9LZjV8zUHUjn0Clq283hTHVpDpku8JgyE",
  },
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: "Zohaib's Portfolio",
    template: "%s | Zohaib's Portfolio",
  },
  description: SITE_CONFIG.description,
  openGraph: {
    title: "Zohaib's Portfolio",
    description: SITE_CONFIG.description,
    siteName: "Zohaib's Portfolio",
    type: "website",
    images: [{ url: "https://zohaibmadni.pages.dev/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
      images: ["/opengraph-image"],
    card: "summary_large_image",
    title: "Zohaib's Portfolio",
    description: SITE_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};


const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Zohaib Madni",
  alternateName: "ZOLF",
  url: "https://zohaibmadni.pages.dev",
  sameAs: [
    "https://github.com/theprimezebii",
    "https://www.linkedin.com/in/zohaib-sec",
    "https://tryhackme.com/p/z0lf",
    "https://profile.hackthebox.com/profile/019c5d50-87bd-73ed-9dd1-f65d52c10ea5",
    "https://pingmynetwork.com/profile/Z0lf"
  ],
  affiliation: {
    "@type": "Organization",
    name: "UIIT, PMAS-Arid Agriculture University, Rawalpindi"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
