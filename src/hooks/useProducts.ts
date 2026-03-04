'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  DocumentSnapshot,
  QueryConstraint,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Product, ProductCategory, SortOption } from '@/types'

const PAGE_SIZE = 12

interface UseProductsOptions {
  category?: ProductCategory | 'all'
  sort?: SortOption
  featuredOnly?: boolean
  pageSize?: number
}

interface UseProductsReturn {
  products: Product[]
  loading: boolean
  error: string | null
  hasMore: boolean
  loadMore: () => Promise<void>
  refresh: () => void
}

export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const { category = 'all', sort = 'newest', featuredOnly = false, pageSize = PAGE_SIZE } = options

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const buildConstraints = useCallback(
    (lastDocument?: DocumentSnapshot | null): QueryConstraint[] => {
      const constraints: QueryConstraint[] = [where('isPublished', '==', true)]

      if (featuredOnly) {
        constraints.push(where('isFeatured', '==', true))
      }

      if (category !== 'all') {
        constraints.push(where('category', '==', category))
      }

      switch (sort) {
        case 'price-asc':
          constraints.push(orderBy('price', 'asc'))
          break
        case 'price-desc':
          constraints.push(orderBy('price', 'desc'))
          break
        default:
          constraints.push(orderBy('createdAt', 'desc'))
      }

      if (lastDocument) {
        constraints.push(startAfter(lastDocument))
      }

      constraints.push(limit(pageSize + 1))
      return constraints
    },
    [category, sort, featuredOnly, pageSize]
  )

  const fetchProducts = useCallback(
    async (lastDocument?: DocumentSnapshot | null, append = false) => {
      setLoading(true)
      setError(null)
      try {
        const constraints = buildConstraints(lastDocument)
        const q = query(collection(db, 'products'), ...constraints)
        const snap = await getDocs(q)
        const docs = snap.docs
        const fetchedMore = docs.length > pageSize
        const items = docs.slice(0, pageSize).map((d) => ({ id: d.id, ...d.data() } as Product))

        setProducts((prev) => (append ? [...prev, ...items] : items))
        setHasMore(fetchedMore)
        setLastDoc(fetchedMore ? docs[pageSize - 1] : null)
      } catch (err) {
        setError('Failed to load products.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    },
    [buildConstraints, pageSize]
  )

  useEffect(() => {
    setProducts([])
    setLastDoc(null)
    fetchProducts()
  }, [category, sort, featuredOnly, refreshKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = async (): Promise<void> => {
    if (!hasMore || loading) return
    await fetchProducts(lastDoc, true)
  }

  const refresh = (): void => setRefreshKey((k) => k + 1)

  return { products, loading, error, hasMore, loadMore, refresh }
}
