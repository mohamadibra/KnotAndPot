'use client'

import { useState, useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { ProductGrid } from '@/components/product/ProductGrid'
import { useProducts } from '@/hooks/useProducts'
import { stripLocalePrefix } from '@/hooks/useLocalizedPath'
import { ProductCategory, SortOption } from '@/types'
import { categoryLabel } from '@/lib/utils'
import { useLanguage } from '@/contexts/LanguageContext'

export function ShopPageClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const { t, locale } = useLanguage()

  const categories: { value: ProductCategory | 'all'; label: string }[] = [
    { value: 'all', label: t.shop.all },
    { value: 'macrame', label: t.shop.macrame },
    { value: 'gypsum', label: t.shop.gypsum },
    { value: 'plants', label: t.shop.plants },
  ]

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'newest', label: t.shop.newest },
    { value: 'price-asc', label: t.shop.priceAsc },
    { value: 'price-desc', label: t.shop.priceDesc },
  ]

  const [category, setCategory] = useState<ProductCategory | 'all'>(
    (searchParams.get('category') as ProductCategory) || 'all'
  )
  const [sort, setSort] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) || 'newest'
  )

  const updateSearchParams = useCallback(
    (newCategory: ProductCategory | 'all', newSort: SortOption) => {
      const params = new URLSearchParams()
      if (newCategory !== 'all') params.set('category', newCategory)
      if (newSort !== 'newest') params.set('sort', newSort)
      const queryStr = params.toString()
      const basePath = stripLocalePrefix(pathname || '/')
      const localizedPath = `/${locale}${basePath === '/' ? '' : basePath}`
      router.push(`${localizedPath}${queryStr ? `?${queryStr}` : ''}`, { scroll: false })
    },
    [router, pathname, locale]
  )

  const handleCategoryChange = (newCategory: ProductCategory | 'all') => {
    setCategory(newCategory)
    updateSearchParams(newCategory, sort)
  }

  const handleSortChange = (newSort: SortOption) => {
    setSort(newSort)
    updateSearchParams(category, newSort)
  }

  const { products, loading, error, hasMore, loadMore } = useProducts({ category, sort })
  const [loadingMore, setLoadingMore] = useState(false)

  const handleLoadMore = async () => {
    setLoadingMore(true)
    await loadMore()
    setLoadingMore(false)
  }

  const currentCategoryLabel = categoryLabel(category, locale)
  const emptyMessage =
    category === 'all'
      ? t.shop.noProducts
      : t.shop.noProductsCategory.replace('{category}', currentCategoryLabel)

  return (
    <div>
      <section className="py-16 px-4 bg-gradient-to-br from-terracotta/10 via-cream/80 to-sage/10 dark:from-terracotta/10 dark:via-dark-surface dark:to-sage/10 text-center" aria-labelledby="shop-heading">
        <div className="max-w-2xl mx-auto">
          <h1 id="shop-heading" className="text-4xl md:text-5xl font-serif text-brown dark:text-cream mb-3">
            {t.shop.heading}
          </h1>
          <p className="text-brown/70 dark:text-cream/70 text-lg">
            {t.shop.subtitle}
          </p>
        </div>
      </section>

      <section className="sticky top-20 md:top-24 z-30 bg-cream/90 dark:bg-dark-bg/90 backdrop-blur-sm border-b border-cream-dark dark:border-dark-border" aria-label={t.shop.heading}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 flex-wrap" role="group" aria-label={t.shop.heading}>
            {categories.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => handleCategoryChange(value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                  category === value
                    ? 'bg-terracotta text-white'
                    : 'bg-white dark:bg-dark-card text-brown dark:text-cream border border-cream-dark dark:border-dark-border hover:border-terracotta hover:text-terracotta'
                }`}
                aria-pressed={category === value}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm text-brown/70 dark:text-cream/70">
            <span className="whitespace-nowrap">{t.shop.sortBy}</span>
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="input py-1.5 pr-8 pl-3 text-sm w-auto"
              aria-label={t.shop.sortBy}
            >
              {sortOptions.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-label={t.shop.heading}>
        {category !== 'all' && (
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm text-brown/70 dark:text-cream/70">{t.shop.showing}</span>
            <span className="px-3 py-1 bg-terracotta/10 text-terracotta text-sm rounded-full flex items-center gap-2">
              {currentCategoryLabel}
              <button
                onClick={() => handleCategoryChange('all')}
                className="hover:text-terracotta-dark"
                aria-label={t.shop.removeFilter}
              >
                &times;
              </button>
            </span>
          </div>
        )}

        {error && (
          <div className="text-center py-12" role="alert">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <button onClick={() => window.location.reload()} className="btn-secondary mt-4 text-sm">
              {t.shop.tryAgain}
            </button>
          </div>
        )}

        <ProductGrid
          products={products}
          loading={loading}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
          loadingMore={loadingMore}
          emptyMessage={emptyMessage}
        />
      </section>
    </div>
  )
}

