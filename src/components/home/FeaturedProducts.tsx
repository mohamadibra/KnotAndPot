'use client'

import Link from 'next/link'
import { useProducts } from '@/hooks/useProducts'
import { useLanguage } from '@/contexts/LanguageContext'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/LoadingSkeleton'
import { useLocalizedPath } from '@/hooks/useLocalizedPath'

export function FeaturedProducts() {
  const { products, loading, error } = useProducts({ featuredOnly: true, pageSize: 4 })
  const { t } = useLanguage()
  const to = useLocalizedPath()

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" aria-labelledby="featured-heading">
      {/* Decorative divider */}
      <div className="flex items-center justify-center gap-3 mb-16" aria-hidden="true">
        <div className="h-px w-16 bg-cream-dark dark:bg-dark-border" />
        <div className="w-2 h-2 rounded-full bg-terracotta" />
        <div className="h-px w-16 bg-cream-dark dark:bg-dark-border" />
      </div>
      <div className="text-center mb-12">
        <h2 id="featured-heading" className="section-title mb-3">
          {t.featured.heading}
        </h2>
        <p className="section-subtitle max-w-xl mx-auto">
          {t.featured.subtitle}
        </p>
      </div>

      {error && (
        <p className="text-center text-red-600 dark:text-red-400 py-8" role="alert">{error}</p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : products.map((p) => <ProductCard key={p.id} product={p} />)
        }
      </div>

      {!loading && products.length === 0 && !error && (
        <p className="text-center text-brown/50 dark:text-cream/40 py-12">{t.featured.noProducts}</p>
      )}

      <div className="mt-10 text-center">
        <Link href={to('/shop')} className="btn-secondary inline-block">
          {t.featured.viewAll}
        </Link>
      </div>
    </section>
  )
}
