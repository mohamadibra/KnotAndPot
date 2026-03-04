'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { ProductGrid } from '@/components/product/ProductGrid'
import { useProducts } from '@/hooks/useProducts'
import { ProductCategory, SortOption } from '@/types'
import { categoryLabel } from '@/lib/utils'

const CATEGORIES: { value: ProductCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'macrame', label: 'Macramé' },
  { value: 'gypsum', label: 'Gypsum' },
  { value: 'plants', label: 'Plants' },
]

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

export default function ShopPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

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
      router.push(`${pathname}${queryStr ? `?${queryStr}` : ''}`, { scroll: false })
    },
    [router, pathname]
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

  return (
    <div>
      {/* Header */}
      <section className="py-16 px-4 bg-gradient-to-br from-terracotta/10 to-cream text-center" aria-labelledby="shop-heading">
        <div className="max-w-2xl mx-auto">
          <h1 id="shop-heading" className="text-4xl md:text-5xl font-serif text-brown mb-3">
            Our Collection
          </h1>
          <p className="text-brown/60 text-lg">
            Handcrafted pieces made with intention — browse and find yours.
          </p>
        </div>
      </section>

      {/* Filters & Sort */}
      <section className="sticky top-16 md:top-20 z-30 bg-cream/95 backdrop-blur-sm border-b border-cream-dark" aria-label="Filter and sort products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Category tabs */}
          <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="Filter by category">
            {CATEGORIES.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => handleCategoryChange(value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                  category === value
                    ? 'bg-terracotta text-white'
                    : 'bg-white text-brown border border-cream-dark hover:border-terracotta hover:text-terracotta'
                }`}
                aria-pressed={category === value}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Sort */}
          <label className="flex items-center gap-2 text-sm text-brown/60">
            <span className="whitespace-nowrap">Sort by:</span>
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="input py-1.5 pr-8 pl-3 text-sm w-auto"
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-label="Products">
        {/* Active filter label */}
        {category !== 'all' && (
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm text-brown/60">Showing:</span>
            <span className="px-3 py-1 bg-terracotta/10 text-terracotta text-sm rounded-full flex items-center gap-2">
              {categoryLabel(category)}
              <button
                onClick={() => handleCategoryChange('all')}
                className="hover:text-terracotta-dark"
                aria-label="Remove category filter"
              >
                ×
              </button>
            </span>
          </div>
        )}

        {error && (
          <div className="text-center py-12" role="alert">
            <p className="text-red-600">{error}</p>
            <button onClick={() => window.location.reload()} className="btn-secondary mt-4 text-sm">
              Try Again
            </button>
          </div>
        )}

        <ProductGrid
          products={products}
          loading={loading}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
          loadingMore={loadingMore}
          emptyMessage={`No ${category !== 'all' ? categoryLabel(category) + ' ' : ''}products available yet.`}
        />
      </section>
    </div>
  )
}
