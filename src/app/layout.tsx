import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://knotandpot.com'

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'Knot & Pot — Handcrafted with Soul',
    template: '%s | Knot & Pot',
  },
  description:
    'Handcrafted macramé art, gypsum pots & sculptures, and curated plant arrangements. Each piece made with love and intention.',
  keywords: ['macrame', 'gypsum', 'handcrafted', 'artisan', 'plants', 'wall hangings', 'decor'],
  authors: [{ name: 'Knot & Pot' }],
  creator: 'Knot & Pot',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: APP_URL,
    siteName: 'Knot & Pot',
    title: 'Knot & Pot — Handcrafted with Soul',
    description: 'Discover handcrafted macramé, gypsum sculptures, and plant arrangements.',
    images: [
      {
        url: '/logo.png',
        width: 800,
        height: 800,
        alt: 'Knot & Pot — Handcrafted with Soul',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Knot & Pot — Handcrafted with Soul',
    description: 'Discover handcrafted macramé, gypsum sculptures, and plant arrangements.',
    images: ['/logo.png'],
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
    icon: '/logo.png',
    apple: '/logo.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="module"
          src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js"
          async
        />
      </head>
      <body className="min-h-screen flex flex-col" suppressHydrationWarning>
        <Navbar />
        <main className="flex-1 pt-16 md:pt-20">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
