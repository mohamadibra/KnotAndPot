'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/LoadingSkeleton'
import { formatPrice, categoryLabel } from '@/lib/utils'
import type { Product } from '@/types'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

function TableRowSkeleton() {
  return (
    <tr className="border-b border-cream-dark">
      {[40, 200, 100, 80, 60, 80].map((w, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className={`h-5 w-[${w}px]`} />
        </td>
      ))}
    </tr>
  )
}

interface PublishToggleProps {
  product: Product
  onToggle: (id: string, value: boolean) => void
}

function PublishToggle({ product, onToggle }: PublishToggleProps) {
  const [busy, setBusy] = useState(false)

  async function handleChange() {
    setBusy(true)
    try {
      const res = await fetchWithAuth(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !product.isPublished }),
      })
      if (!res.ok) throw new Error('Failed to update')
      onToggle(product.id, !product.isPublished)
    } catch {
      // Revert optimistic update is handled in parent
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      onClick={handleChange}
      disabled={busy}
      aria-label={product.isPublished ? 'Unpublish product' : 'Publish product'}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        product.isPublished ? 'bg-sage' : 'bg-brown/20'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform duration-200 ${
          product.isPublished ? 'translate-x-4' : 'translate-x-0.5'
        }`}
      />
    </button>
  )
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchWithAuth('/api/products?admin=true')
      if (!res.ok) throw new Error('Failed to load products')
      const data = await res.json()
      setProducts(Array.isArray(data) ? data : (data.data ?? []))
    } catch {
      setError('Could not load products. Please refresh.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  function handleTogglePublish(id: string, value: boolean) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isPublished: value } : p))
    )
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetchWithAuth(`/api/products/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch {
      setError('Could not delete product. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif text-brown">Products</h1>
          <p className="text-brown/60 text-sm mt-1">
            {loading ? 'Loading…' : `${products.length} product${products.length !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary" size="md">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </Button>
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-4">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-medium text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cream-dark bg-cream/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-brown/50 uppercase tracking-wider w-14">
                  Image
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-brown/50 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-brown/50 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-brown/50 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-brown/50 uppercase tracking-wider">
                  Published
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-brown/50 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} />)
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-brown/40">
                    <div className="flex flex-col items-center gap-3">
                      <svg className="w-10 h-10 text-brown/20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <p className="text-sm">No products yet.</p>
                      <Link href="/admin/products/new" className="text-terracotta text-sm font-medium hover:underline">
                        Add your first product
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="border-b border-cream-dark last:border-0 hover:bg-cream/40 transition-colors">
                    {/* Thumbnail */}
                    <td className="px-4 py-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-cream-dark shrink-0">
                        {product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-brown/20">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Name */}
                    <td className="px-4 py-3 font-medium text-brown max-w-[200px]">
                      <span className="truncate block">{product.name}</span>
                      {product.isFeatured && (
                        <span className="inline-flex items-center gap-1 text-xs text-terracotta font-normal mt-0.5">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          Featured
                        </span>
                      )}
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-sage/15 text-sage">
                        {categoryLabel(product.category)}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3 text-brown/80">
                      {formatPrice(product.price, product.currency)}
                    </td>

                    {/* Published toggle */}
                    <td className="px-4 py-3">
                      <PublishToggle product={product} onToggle={handleTogglePublish} />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/products/${product.id}/edit`}>
                          <Button variant="ghost" size="sm">
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteTarget(product)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Product"
      >
        <div className="space-y-4">
          <p className="text-brown/80 text-sm">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-brown">&quot;{deleteTarget?.name}&quot;</span>?
            This action cannot be undone and will permanently remove the product and its images.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleting}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
