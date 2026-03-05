import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Providers } from '@/components/Providers'
import { getRequestLocale, getRequestTheme } from '@/lib/requestState'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://knotandpot.com'

const SEO_COPY = {
  en: {
    title: 'Knot & Pot - Handcrafted with Soul',
    description:
      'Handcrafted macrame art, gypsum pots and sculptures, and curated plant arrangements. Each piece made with love and intention.',
    ogDescription: 'Discover handcrafted macrame, gypsum sculptures, and plant arrangements.',
  },
  ar: {
    title: 'Knot & Pot - حِرف يدوية بروح فنية',
    description:
      'اكتشف فن المكرامية اليدوي، منحوتات الجبس، وتنسيقات النباتات المصنوعة بحب وعناية.',
    ogDescription: 'اكتشف قطع Knot & Pot الفنية المصنوعة يدويا بذوق راق.',
  },
} as const

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale()
  const copy = SEO_COPY[locale]

  return {
    metadataBase: new URL(APP_URL),
    title: {
      default: copy.title,
      template: '%s | Knot & Pot',
    },
    description: copy.description,
    keywords: ['macrame', 'gypsum', 'handcrafted', 'artisan', 'plants', 'wall hangings', 'decor'],
    authors: [{ name: 'Knot & Pot' }],
    creator: 'Knot & Pot',
    alternates: {
      canonical: `${APP_URL}/${locale}`,
      languages: {
        en: `${APP_URL}/en`,
        ar: `${APP_URL}/ar`,
      },
    },
    openGraph: {
      type: 'website',
      locale: locale === 'ar' ? 'ar_LB' : 'en_US',
      url: `${APP_URL}/${locale}`,
      siteName: 'Knot & Pot',
      title: copy.title,
      description: copy.ogDescription,
      images: [
        {
          url: '/logo3.png',
          width: 800,
          height: 800,
          alt: copy.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.title,
      description: copy.ogDescription,
      images: ['/logo3.png'],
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
      apple: '/logo3.png',
    },
  }
}

const FOUC_SCRIPT = `
(function(){
  try {
    var t = localStorage.getItem('kp-theme');
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else if (t === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  } catch (e) {}
})();
`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialLocale = await getRequestLocale()
  const initialTheme = await getRequestTheme()
  const dir = initialLocale === 'ar' ? 'rtl' : 'ltr'

  return (
    <html
      lang={initialLocale}
      dir={dir}
      className={`scroll-smooth ${initialTheme === 'dark' ? 'dark' : ''}`}
      suppressHydrationWarning
    >
      <head suppressHydrationWarning>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="module"
          src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js"
          async
        />
        <script dangerouslySetInnerHTML={{ __html: FOUC_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col" suppressHydrationWarning>
        <Providers initialLocale={initialLocale} initialTheme={initialTheme}>
          <Navbar />
          <main className="flex-1 pt-20 md:pt-24">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
