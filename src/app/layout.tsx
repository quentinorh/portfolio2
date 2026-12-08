import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

const siteUrl = "https://quentino.io";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Quentin Orhant · Fabmanager, maker et développeur",
  description: "Je conçois, fabrique et transmets, de l'atelier jusqu'au code, avec une approche d'éco-conception.",
  keywords: ["maker", "développeur", "freelance", "écologie", "numérique", "low-tech", "prototypage", "Bretagne"],
  authors: [{ name: "Quentin Orhant" }],
  creator: "Quentin Orhant",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    title: "Quentin Orhant · Fabmanager, maker et développeur",
    description: "Je conçois, fabrique et transmets, de l'atelier jusqu'au code, avec une approche d'éco-conception.",
    siteName: "Quentin Orhant",
    images: [
      {
        url: "/imageOG.png",
        width: 1200,
        height: 630,
        alt: "Quentin Orhant · Fabmanager, maker et développeur",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quentin Orhant · Fabmanager, maker et développeur",
    description: "Je conçois, fabrique et transmets, de l'atelier jusqu'au code, avec une approche d'éco-conception.",
    images: ["/imageOG.png"],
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
    <html lang="fr" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Preconnect to Cloudinary for faster image loading */}
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        
        {/* Theme color for mobile browsers */}
        <meta name="theme-color" content="#efebe4" />
      </head>
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
