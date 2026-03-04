'use client'

import { useState, useRef, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import type { ProductCategory } from '@/types'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface FormErrors {
  name?: string
  description?: string
  price?: string
  category?: string
  images?: string
}

interface ImagePreview {
  file: File
  url: string
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
      <legend className="text-base font-semibold text-brown sr-only">{title}</legend>
      <h2 className="text-base font-semibold text-brown border-b border-cream-dark pb-3 mb-4" aria-hidden="true">
        {title}
      </h2>
      {children}
    </fieldset>
  )
}

export default function NewProductPage() {
  const router = useRouter()

  // Form fields
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [category, setCategory] = useState<ProductCategory>('macrame')
  const [isPublished, setIsPublished] = useState(false)
  const [isFeatured, setIsFeatured] = useState(false)

  // Image state
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([])
  const imageInputRef = useRef<HTMLInputElement>(null)

  // 3D model state
  const [modelFile, setModelFile] = useState<File | null>(null)
  const modelInputRef = useRef<HTMLInputElement>(null)

  // UI state
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function validate(): boolean {
    const next: FormErrors = {}
    if (!name.trim()) next.name = 'Product name is required.'
    if (!description.trim()) next.description = 'Description is required.'
    if (!price || isNaN(Number(price)) || Number(price) <= 0) {
      next.price = 'A valid price greater than 0 is required.'
    }
    if (!category) next.category = 'Please select a category.'
    if (imagePreviews.length === 0) next.images = 'At least one product image is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    const previews: ImagePreview[] = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }))
    setImagePreviews((prev) => [...prev, ...previews])
    setErrors((prev) => ({ ...prev, images: undefined }))
    // Reset input so the same file can be re-selected
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  function removeImage(index: number) {
    setImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index].url)
      return prev.filter((_, i) => i !== index)
    })
  }

  function handleModelChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setModelFile(file)
    if (modelInputRef.current) modelInputRef.current.value = ''
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('name', name.trim())
      formData.append('description', description)
      formData.append('price', price)
      formData.append('currency', currency)
      formData.append('category', category)
      formData.append('isPublished', String(isPublished))
      formData.append('isFeatured', String(isFeatured))

      imagePreviews.forEach((preview) => {
        formData.append('images', preview.file)
      })

      if (modelFile) {
        formData.append('model', modelFile)
      }

      const res = await fetchWithAuth('/api/products', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? 'Failed to create product.')
      }

      // Clean up object URLs before navigating
      imagePreviews.forEach((p) => URL.revokeObjectURL(p.url))
      router.push('/admin/products')
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="p-2 rounded-xl text-brown/60 hover:text-brown hover:bg-white transition-colors" aria-label="Back to products">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-3xl font-serif text-brown">Add Product</h1>
          <p className="text-brown/60 text-sm mt-0.5">Fill in the details to create a new listing.</p>
        </div>
      </div>

      {/* Submit error */}
      {submitError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Basic info */}
        <FormSection title="Basic Information">
          <Input
            label="Product Name"
            placeholder="e.g. Boho Wall Hanging"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
          />

          <div className="space-y-1">
            <label htmlFor="description" className="label">
              Description <span className="text-brown/40 font-normal">(HTML supported)</span>
            </label>
            <Textarea
              id="description"
              placeholder="<p>Describe your product…</p>"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
              rows={8}
              className="font-mono text-sm"
              required
            />
            <p className="text-xs text-brown/40">
              You can use basic HTML tags: &lt;p&gt;, &lt;strong&gt;, &lt;em&gt;, &lt;ul&gt;, &lt;li&gt;, etc.
            </p>
          </div>
        </FormSection>

        {/* Pricing & Category */}
        <FormSection title="Pricing &amp; Category">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Price"
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              error={errors.price}
              required
            />

            <div className="space-y-1">
              <label htmlFor="currency" className="label">Currency</label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="input"
              >
                <option value="USD">USD — US Dollar</option>
                <option value="LBP">LBP — Lebanese Pound</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="category" className="label">Category</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="input"
              required
            >
              <option value="macrame">Macramé</option>
              <option value="gypsum">Gypsum</option>
              <option value="plants">Plants</option>
            </select>
            {errors.category && (
              <p className="text-sm text-red-600" role="alert">{errors.category}</p>
            )}
          </div>
        </FormSection>

        {/* Visibility */}
        <FormSection title="Visibility">
          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-cream-dark text-terracotta focus:ring-terracotta"
              />
              <div>
                <span className="text-sm font-medium text-brown group-hover:text-terracotta transition-colors">
                  Published
                </span>
                <p className="text-xs text-brown/50 mt-0.5">Make this product visible on the storefront.</p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-cream-dark text-terracotta focus:ring-terracotta"
              />
              <div>
                <span className="text-sm font-medium text-brown group-hover:text-terracotta transition-colors">
                  Featured
                </span>
                <p className="text-xs text-brown/50 mt-0.5">Highlight this product on the homepage.</p>
              </div>
            </label>
          </div>
        </FormSection>

        {/* Images */}
        <FormSection title="Product Images">
          {/* Preview grid */}
          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
              {imagePreviews.map((preview, i) => (
                <div key={preview.url} className="relative group aspect-square rounded-xl overflow-hidden bg-cream-dark">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview.url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 bg-brown/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    aria-label={`Remove image ${i + 1}`}
                  >
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 text-[10px] bg-terracotta text-white px-1.5 py-0.5 rounded font-medium">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Upload button */}
          <div>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="sr-only"
              id="image-upload"
              aria-describedby={errors.images ? 'image-error' : undefined}
            />
            <label
              htmlFor="image-upload"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-cream-dark rounded-xl cursor-pointer hover:border-terracotta hover:bg-terracotta/5 transition-colors duration-200"
            >
              <svg className="w-8 h-8 text-brown/30 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm text-brown/60">
                <span className="text-terracotta font-medium">Click to upload</span> images
              </span>
              <span className="text-xs text-brown/40 mt-1">PNG, JPG, WebP — multiple allowed</span>
            </label>
            {errors.images && (
              <p id="image-error" className="text-sm text-red-600 mt-1" role="alert">{errors.images}</p>
            )}
          </div>
        </FormSection>

        {/* 3D Model */}
        <FormSection title="3D Model (Optional)">
          <div>
            <input
              ref={modelInputRef}
              type="file"
              accept=".glb"
              onChange={handleModelChange}
              className="sr-only"
              id="model-upload"
            />
            <label
              htmlFor="model-upload"
              className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-cream-dark rounded-xl cursor-pointer hover:border-terracotta hover:bg-terracotta/5 transition-colors duration-200"
            >
              <svg className="w-8 h-8 text-brown/30 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
              </svg>
              {modelFile ? (
                <span className="text-sm text-brown font-medium">{modelFile.name}</span>
              ) : (
                <>
                  <span className="text-sm text-brown/60">
                    <span className="text-terracotta font-medium">Click to upload</span> a .glb file
                  </span>
                  <span className="text-xs text-brown/40 mt-1">GLB 3D model for interactive viewer</span>
                </>
              )}
            </label>
            {modelFile && (
              <button
                type="button"
                onClick={() => setModelFile(null)}
                className="mt-2 text-xs text-red-600 hover:text-red-700 font-medium"
              >
                Remove model
              </button>
            )}
          </div>
        </FormSection>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/admin/products">
            <Button variant="ghost" type="button" disabled={submitting}>
              Cancel
            </Button>
          </Link>
          <Button variant="primary" type="submit" loading={submitting} size="lg">
            Create Product
          </Button>
        </div>
      </form>
    </div>
  )
}
