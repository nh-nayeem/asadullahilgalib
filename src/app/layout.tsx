import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Courier_Prime } from 'next/font/google'
import SiteAnalytics from '@/components/SiteAnalytics'
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, SOCIAL_LINKS } from '@/lib/site'

const courierPrime = Courier_Prime({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-typewriter',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  keywords: [
    'Asadullahil Galib',
    'Galib filmmaker',
    'Bangladeshi filmmaker',
    'filmmaker Bangladesh',
    'short film director',
    'cinematographer',
    'visual storyteller',
    'Joar short film',
    'Post Baksho',
    'Qaseeda',
    'Dhaka filmmaker',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en_US',
    images: [{ url: OG_IMAGE, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  verification: {
    // Paste the token from Google Search Console (HTML tag method) into this env var
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
}

export const viewport: Viewport = {
  themeColor: '#000000',
}

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE_NAME,
  alternateName: 'Galib',
  url: SITE_URL,
  image: OG_IMAGE.startsWith('http') ? OG_IMAGE : `${SITE_URL}${OG_IMAGE}`,
  jobTitle: 'Filmmaker',
  description: SITE_DESCRIPTION,
  nationality: 'Bangladeshi',
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Dhaka' },
  knowsAbout: ['Film Direction', 'Cinematography', 'Screenwriting', 'Video Editing', 'Photography', 'Graphic Design'],
  award: ['Best National Short — 6th Bogura International Film Festival 2026 (Joar)'],
  sameAs: SOCIAL_LINKS,
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`h-full ${courierPrime.variable}`}>
      <body className={`min-h-full ${courierPrime.className} bg-black text-white antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([personJsonLd, websiteJsonLd]) }}
        />
        {children}
        <SiteAnalytics />
      </body>
    </html>
  )
}
