import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { Libre_Caslon_Display, Plus_Jakarta_Sans } from 'next/font/google'
import { BagProvider } from '@/components/bag-provider'
import './globals.css'

const libreCaslon = Libre_Caslon_Display({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-caslon',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Cath Burley Jewellery — Handmade Silver & Gold Jewellery, East Devon',
    template: '%s · Cath Burley Jewellery',
  },
  description:
    'Handmade 925 sterling silver, brass, and 24ct gold-plated necklaces, earrings, and bracelets individually made in East Devon by Cath Burley. Free UK delivery over £75.',
  metadataBase: new URL('https://cathburley.co.uk'),
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: 'https://cathburley.co.uk',
    siteName: 'Cath Burley Jewellery',
    title: 'Cath Burley Jewellery — Handmade Silver & Gold Jewellery',
    description:
      'Handmade 925 sterling silver, brass, and 24ct gold-plated jewellery, all individually made in East Devon.',
    images: [
      {
        url: '/images/hero-necklaces.jpg',
        width: 1800,
        height: 1200,
        alt: 'Handmade 24ct gold-plated necklaces by Cath Burley Jewellery',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cath Burley Jewellery — Handmade Silver & Gold Jewellery',
    description:
      'Handmade 925 sterling silver, brass, and 24ct gold-plated jewellery, all individually made in East Devon.',
    images: ['/images/hero-necklaces.jpg'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-GB" className={`${libreCaslon.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory text-ink selection:bg-brass/20 selection:text-ink">
        <BagProvider>{children}</BagProvider>
        <Analytics />
      </body>
    </html>
  )
}
