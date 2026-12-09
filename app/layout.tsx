import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';

const display = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700'],
});

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://mizizi-coffee.example'),
  title: {
    default: 'MIZIZI COFFEE — Rooted in the Land. Crafted for the Moment.',
    template: '%s | MIZIZI COFFEE',
  },
  description:
    'A cinematic concept website for MIZIZI COFFEE, a fictional premium Kenyan specialty coffee brand told through scroll-driven 3D storytelling.',
  keywords: ['Mizizi Coffee', 'Kenyan coffee', 'cinematic website', 'scroll storytelling', '3D web design'],
  openGraph: {
    title: 'MIZIZI COFFEE',
    description: 'Rooted in the land. Crafted for the moment. A cinematic concept coffee experience.',
    type: 'website',
    images: [{ url: '/images/og-image.jpg', width: 1440, height: 810, alt: 'MIZIZI COFFEE cinematic product composition' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MIZIZI COFFEE',
    description: 'A cinematic scroll-driven specialty coffee concept.',
    images: ['/images/og-image.jpg'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#172A20',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
