import type { Metadata } from 'next'
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google'
import { BagProvider } from '@/components/bag-provider'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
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
    default: 'Cath Burley Jewellery — Silver and Gold Jewellery',
    template: '%s · Cath Burley Jewellery',
  },
  description:
    'Handmade silver, brass, and 24ct gold-plated jewellery, all individually made in East Devon by Cath Burley.',
  metadataBase: new URL('https://cathburley.co.uk'),
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-GB" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory text-ink selection:bg-brass/20 selection:text-ink">
        <BagProvider>{children}</BagProvider>
      </body>
    </html>
  )
}
