import { ThemeProvider } from "@/components/shared/ThemeProvider";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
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
      images: [{ url: "/opengraph-image", width: 1200, height: 630, type: "image/png" }],
    type: "website",
    locale: "en_US",
    url: SITE_CONFIG.url,
    title: "Zohaib's Portfolio",
    description: SITE_CONFIG.description,
    siteName: "Zohaib's Portfolio",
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
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
