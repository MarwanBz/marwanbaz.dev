import "./globals.css";

import { Analytics } from "@vercel/analytics/react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StructuredData } from "@/components/structured-data";
import { SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Marwan Baz | Web Dev & Techie",
    template: "%s | Marwan Baz"
  },
  description: "I am Marwan, a web dev and techie who loves to work with computers and software. I build web apps with React, Next.js, and TypeScript.",
  keywords: ["Web Developer", "Techie", "React", "Next.js", "TypeScript", "Web Development"],
  authors: [{ name: "Marwan Baz", url: SITE_URL }],
  creator: "Marwan Baz",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    title: "Marwan Baz | Web Dev & Techie",
    description: "I am Marwan, a web dev and techie who loves to work with computers and software.",
    siteName: "Marwan Baz"
  },
  twitter: {
    card: "summary_large_image",
    title: "Marwan Baz | Web Dev & Techie",
    description: "I am Marwan, a web dev and techie who loves to work with computers and software.",
    creator: "@marwanbz_"
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </div>
          <StructuredData />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
