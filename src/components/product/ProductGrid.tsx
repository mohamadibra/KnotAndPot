'use client'

import { Product } from '@/types'
import { ProductCard } from './ProductCard'
import { ProductGridSkeleton } from '@/components/ui/LoadingSkeleton'
import { Button } from '@/components/ui/Button'
import { useLanguage } from '@/contexts/LanguageContext'

interface ProductGridProps {
  products: Product[]
  loading?: boolean
  hasMore?: boolean
  onLoadMore?: () => void
  loadingMore?: boolean
  emptyMessage?: string
}

export function ProductGrid({
  products,
  loading = false,
  hasMore = false,
  onLoadMore,
  loadingMore = false,
  emptyMessage,
}: ProductGridProps) {
  const { t } = useLanguage()
  const resolvedEmptyMessage = emptyMessage ?? t.shop.noProducts

  if (loading) {
    return <ProductGridSkeleton count={8} />
  }

  if (!loading && products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-6xl mb-4" aria-hidden="true">🌿</div>
        <p className="text-brown/65 dark:text-cream/65 text-lg">{resolvedEmptyMessage}</p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {hasMore && onLoadMore && (
        <div className="mt-12 flex justify-center">
          <Button
            onClick={onLoadMore}
            loading={loadingMore}
            variant="secondary"
            size="lg"
          >
            {t.product.loadMore}
          </Button>
        </div>
      )}
    </div>
  )
}
