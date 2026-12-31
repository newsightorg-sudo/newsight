import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import React, { Suspense } from 'react';
import './globals.css';
import { ThemeProvider } from '@/components/public/ThemeProvider';
import NavigationProgressBar from '@/components/public/NavigationProgressBar';
import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
  KERALA_SEO_KEYWORDS,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from '@/lib/seo';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'NEWSIGHT | Latest Kerala News, Breaking News & Visual Journalism',
    template: '%s | NEWSIGHT',
  },
  description: SITE_DESCRIPTION,
  keywords: KERALA_SEO_KEYWORDS,
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/logo3.png',
    shortcut: '/logo3.png',
    apple: '/logo3.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'NEWSIGHT | Latest Kerala News, Breaking News & Visual Journalism',
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/logo3.png',
        width: 1200,
        height: 630,
        alt: 'NEWSIGHT - Digital News & Visual Journalism from Kerala',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEWSIGHT | Latest Kerala News & Visual Journalism',
    description: SITE_DESCRIPTION,
    images: ['/logo3.png'],
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#080B11' },
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();
  const orgJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebsiteJsonLd();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} antialiased`}
    >
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans selection:bg-[#E50914] selection:text-white flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, '\\u003c') }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, '\\u003c') }}
        />
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}', { page_path: window.location.pathname });
              `}
            </Script>
          </>
        )}
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
