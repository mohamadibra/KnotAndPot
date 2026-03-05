'use client'

import { useState, useEffect, useRef, type ChangeEvent, type FormEvent } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/LoadingSkeleton'
import type { Product, ProductCategory } from '@/types'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { useLanguage } from '@/contexts/LanguageContext'

interface FormErrors {
  name?: string
  description?: string
  price?: string
  category?: string
  images?: string
}

interface NewImagePreview {
  file: File
  url: string
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm space-y-4 border border-cream-dark dark:border-dark-border">
      <legend className="text-base font-semibold text-brown dark:text-cream sr-only">{title}</legend>
      <h2 className="text-base font-semibold text-brown dark:text-cream border-b border-cream-dark dark:border-dark-border pb-3 mb-4" aria-hidden="true">
        {title}
      </h2>
      {children}
    </fieldset>
  )
}

function LoadingForm() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="w-9 h-9 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-36" />
        </div>
      </div>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm space-y-4 border border-cream-dark dark:border-dark-border">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  )
}

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const { t } = useLanguage()

  const [product, setProduct] = useState<Product | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadingProduct, setLoadingProduct] = useState(true)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [category, setCategory] = useState<ProductCategory>('macrame')
  const [isPublished, setIsPublished] = useState(false)
  const [isFeatured, setIsFeatured] = useState(false)

  const [existingImages, setExistingImages] = useState<string[]>([])
  const [newImagePreviews, setNewImagePreviews] = useState<NewImagePreview[]>([])
  const imageInputRef = useRef<HTMLInputElement>(null)

  const [existingModelUrl, setExistingModelUrl] = useState<string | null>(null)
  const [newModelFile, setNewModelFile] = useState<File | null>(null)
  const [removeModel, setRemoveModel] = useState(false)
  const modelInputRef = useRef<HTMLInputElement>(null)

  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setLoadingProduct(true)
      setLoadError(null)
      try {
        const res = await fetchWithAuth(`/api/products/${id}`)
        if (!res.ok) throw new Error('Product not found.')
        const data: Product = await res.json()
        setProduct(data)
        setName(data.name)
        setDescription(data.description)
        setPrice(String(data.price))
        setCurrency(data.currency)
        setCategory(data.category)
        setIsPublished(data.isPublished)
        setIsFeatured(data.isFeatured)
        setExistingImages(data.images)
        setExistingModelUrl(data.modelUrl)
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : t.admin.couldNotLoadProducts)
      } finally {
        setLoadingProduct(false)
      }
    }
    load()
  }, [id, t.admin.couldNotLoadProducts])

  function validate(): boolean {
    const next: FormErrors = {}
    if (!name.trim()) next.name = t.admin.productNameRequired
    if (!description.trim()) next.description = t.admin.descriptionRequired
    if (!price || isNaN(Number(price)) || Number(price) <= 0) {
      next.price = t.admin.priceRequired
    }
    if (!category) next.category = t.admin.categoryRequired
    if (existingImages.length === 0 && newImagePreviews.length === 0) {
      next.images = t.admin.imageRequired
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    const previews: NewImagePreview[] = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }))
    setNewImagePreviews((prev) => [...prev, ...previews])
    setErrors((prev) => ({ ...prev, images: undefined }))
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  function removeNewImage(index: number) {
    setNewImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index].url)
      return prev.filter((_, i) => i !== index)
    })
  }

  function removeExistingImage(url: string) {
    setExistingImages((prev) => prev.filter((u) => u !== url))
  }

  function handleModelChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setNewModelFile(file)
    setRemoveModel(false)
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
      formData.append('existingImages', JSON.stringify(existingImages))

      newImagePreviews.forEach((preview) => {
        formData.append('images', preview.file)
      })

      if (newModelFile) {
        formData.append('model', newModelFile)
      } else if (removeModel) {
        formData.append('removeModel', 'true')
      } else if (existingModelUrl) {
        formData.append('existingModelUrl', existingModelUrl)
      }

      const res = await fetchWithAuth(`/api/products/${id}`, {
        method: 'PUT',
        body: formData,
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? t.admin.couldNotLoadProducts)
      }

      newImagePreviews.forEach((p) => URL.revokeObjectURL(p.url))
      router.push('/admin/products')
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : t.contact.genericError)
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingProduct) return <LoadingForm />

  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/products" className="p-2 rounded-xl text-brown/60 dark:text-cream/60 hover:text-brown dark:hover:text-cream hover:bg-white dark:hover:bg-dark-card transition-colors" aria-label={t.admin.backToProducts}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-3xl font-serif text-brown dark:text-cream">{t.admin.editProductHeading}</h1>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-4 text-sm text-red-700">
          {loadError}
          <div className="mt-3">
            <Link href="/admin/products" className="text-red-600 font-medium hover:underline">
              {t.admin.backToProducts}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const effectiveModelUrl = newModelFile ? newModelFile.name : removeModel ? null : existingModelUrl

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="p-2 rounded-xl text-brown/60 dark:text-cream/60 hover:text-brown dark:hover:text-cream hover:bg-white dark:hover:bg-dark-card transition-colors" aria-label={t.admin.backToProducts}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-3xl font-serif text-brown dark:text-cream">{t.admin.editProductHeading}</h1>
          <p className="text-brown/60 dark:text-cream/60 text-sm mt-0.5 truncate max-w-xs">{product?.name}</p>
        </div>
      </div>

      {submitError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <FormSection title={t.admin.basicInfo}>
          <Input
            label={t.admin.productName}
            placeholder={t.admin.productNamePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
          />

          <div className="space-y-1">
            <label htmlFor="description" className="label">
              {t.admin.description} <span className="text-brown/40 dark:text-cream/40 font-normal">{t.admin.htmlSupported}</span>
            </label>
            <Textarea
              id="description"
              placeholder={t.admin.descriptionPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
              rows={8}
              className="font-mono text-sm"
              required
            />
            <p className="text-xs text-brown/40 dark:text-cream/40">
              {t.admin.htmlHint}
            </p>
          </div>
        </FormSection>

        <FormSection title={t.admin.pricingCategory}>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t.admin.price}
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
              <label htmlFor="currency" className="label">{t.admin.currency}</label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="input"
              >
                <option value="USD">{t.admin.usd}</option>
                <option value="LBP">{t.admin.lbp}</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="category" className="label">{t.admin.categoryLabel}</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="input"
              required
            >
              <option value="macrame">{t.shop.macrame}</option>
              <option value="gypsum">{t.shop.gypsum}</option>
              <option value="plants">{t.shop.plants}</option>
            </select>
            {errors.category && (
              <p className="text-sm text-red-600" role="alert">{errors.category}</p>
            )}
          </div>
        </FormSection>

        <FormSection title={t.admin.visibility}>
          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-cream-dark text-terracotta focus:ring-terracotta"
              />
              <div>
                <span className="text-sm font-medium text-brown dark:text-cream group-hover:text-terracotta transition-colors">
                  {t.admin.publishedLabel}
                </span>
                <p className="text-xs text-brown/50 dark:text-cream/50 mt-0.5">{t.admin.publishedDesc}</p>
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
                <span className="text-sm font-medium text-brown dark:text-cream group-hover:text-terracotta transition-colors">
                  {t.admin.featuredLabel}
                </span>
                <p className="text-xs text-brown/50 dark:text-cream/50 mt-0.5">{t.admin.featuredDesc}</p>
              </div>
            </label>
          </div>
        </FormSection>

        <FormSection title={t.admin.productImages}>
          {existingImages.length > 0 && (
            <div>
              <p className="text-xs font-medium text-brown/50 dark:text-cream/50 uppercase tracking-wider mb-3">{t.admin.currentImages}</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                {existingImages.map((url, i) => (
                  <div key={url} className="relative group aspect-square rounded-xl overflow-hidden bg-cream-dark dark:bg-dark-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`${t.admin.image} ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(url)}
                      className="absolute inset-0 bg-brown/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      aria-label={`${t.admin.delete} ${i + 1}`}
                    >
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 text-[10px] bg-terracotta text-white px-1.5 py-0.5 rounded font-medium">
                        {t.admin.cover}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {newImagePreviews.length > 0 && (
            <div>
              <p className="text-xs font-medium text-brown/50 dark:text-cream/50 uppercase tracking-wider mb-3">{t.admin.newImages}</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                {newImagePreviews.map((preview, i) => (
                  <div key={preview.url} className="relative group aspect-square rounded-xl overflow-hidden bg-cream-dark dark:bg-dark-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview.url} alt={`${t.admin.newImages} ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewImage(i)}
                      className="absolute inset-0 bg-brown/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      aria-label={`${t.admin.delete} ${i + 1}`}
                    >
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    <span className="absolute bottom-1 left-1 text-[10px] bg-sage text-white px-1.5 py-0.5 rounded font-medium">
                      {t.admin.new}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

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
              className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-cream-dark dark:border-dark-border rounded-xl cursor-pointer hover:border-terracotta hover:bg-terracotta/5 transition-colors duration-200"
            >
              <svg className="w-7 h-7 text-brown/30 dark:text-cream/30 mb-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-sm text-brown/60 dark:text-cream/60">
                <span className="text-terracotta font-medium">{t.admin.addMoreImages}</span>
              </span>
              <span className="text-xs text-brown/40 dark:text-cream/40 mt-1">{t.admin.imageFormats}</span>
            </label>
            {errors.images && (
              <p id="image-error" className="text-sm text-red-600 mt-1" role="alert">{errors.images}</p>
            )}
          </div>
        </FormSection>

        <FormSection title={t.admin.model3d}>
          {effectiveModelUrl && (
            <div className="flex items-center gap-3 px-4 py-3 bg-cream dark:bg-dark-surface rounded-xl mb-2">
              <svg className="w-5 h-5 text-sage shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
              </svg>
              <span className="text-sm text-brown dark:text-cream truncate flex-1">{effectiveModelUrl}</span>
              <button
                type="button"
                onClick={() => {
                  setNewModelFile(null)
                  setRemoveModel(true)
                }}
                className="text-xs text-red-600 hover:text-red-700 font-medium shrink-0"
              >
                {t.admin.removeModel}
              </button>
            </div>
          )}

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
              className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-cream-dark dark:border-dark-border rounded-xl cursor-pointer hover:border-terracotta hover:bg-terracotta/5 transition-colors duration-200"
            >
              <svg className="w-6 h-6 text-brown/30 dark:text-cream/30 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-sm text-brown/60 dark:text-cream/60">
                <span className="text-terracotta font-medium">
                  {effectiveModelUrl ? t.admin.replaceGlb : t.admin.uploadGlb} {t.admin.glbFile}
                </span>
              </span>
            </label>
          </div>
        </FormSection>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/admin/products">
            <Button variant="ghost" type="button" disabled={submitting}>
              {t.admin.cancel}
            </Button>
          </Link>
          <Button variant="primary" type="submit" loading={submitting} size="lg">
            {t.admin.saveChanges}
          </Button>
        </div>
      </form>
    </div>
  )
}
