'use client'

import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { useLocalizedPath } from '@/hooks/useLocalizedPath'

export function NotFoundClient() {
  const { t } = useLanguage()
  const to = useLocalizedPath()

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20">
      <div className="text-center max-w-md">
        <p className="text-8xl font-serif text-terracotta/30 font-bold" aria-hidden="true">404</p>
        <h1 className="text-3xl font-serif text-brown dark:text-cream mt-4 mb-3">{t.notFound.heading}</h1>
        <p className="text-brown/70 dark:text-cream/70 mb-8">
          {t.notFound.text}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={to('/')} className="btn-primary">
            {t.notFound.goHome}
          </Link>
          <Link href={to('/shop')} className="btn-secondary">
            {t.notFound.browseShop}
          </Link>
        </div>
      </div>
    </div>
  )
}
