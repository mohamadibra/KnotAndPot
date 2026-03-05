'use client'

import { useState, useRef, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import type { ProductCategory } from '@/types'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { useLanguage } from '@/contexts/LanguageContext'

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
    <fieldset className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm space-y-4 border border-cream-dark dark:border-dark-border">
      <legend className="text-base font-semibold text-brown dark:text-cream sr-only">{title}</legend>
      <h2 className="text-base font-semibold text-brown dark:text-cream border-b border-cream-dark dark:border-dark-border pb-3 mb-4" aria-hidden="true">
        {title}
      </h2>
      {children}
    </fieldset>
  )
}

export default function NewProductPage() {
  const router = useRouter()
  const { t } = useLanguage()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [category, setCategory] = useState<ProductCategory>('macrame')
  const [isPublished, setIsPublished] = useState(false)
  const [isFeatured, setIsFeatured] = useState(false)

  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([])
  const imageInputRef = useRef<HTMLInputElement>(null)

  const [modelFile, setModelFile] = useState<File | null>(null)
  const modelInputRef = useRef<HTMLInputElement>(null)

  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function validate(): boolean {
    const next: FormErrors = {}
    if (!name.trim()) next.name = t.admin.productNameRequired
    if (!description.trim()) next.description = t.admin.descriptionRequired
    if (!price || isNaN(Number(price)) || Number(price) <= 0) {
      next.price = t.admin.priceRequired
    }
    if (!category) next.category = t.admin.categoryRequired
    if (imagePreviews.length === 0) next.images = t.admin.imageRequired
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
        throw new Error(body.error ?? t.admin.couldNotLoadProducts)
      }

      imagePreviews.forEach((p) => URL.revokeObjectURL(p.url))
      router.push('/admin/products')
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : t.contact.genericError)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="p-2 rounded-xl text-brown/60 dark:text-cream/60 hover:text-brown dark:hover:text-cream hover:bg-white dark:hover:bg-dark-card transition-colors" aria-label={t.admin.backToProducts}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-3xl font-serif text-brown dark:text-cream">{t.admin.addProductHeading}</h1>
          <p className="text-brown/60 dark:text-cream/60 text-sm mt-0.5">{t.admin.addProductDesc}</p>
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
          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
              {imagePreviews.map((preview, i) => (
                <div key={preview.url} className="relative group aspect-square rounded-xl overflow-hidden bg-cream-dark dark:bg-dark-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview.url} alt={`${t.admin.image} ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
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
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-cream-dark dark:border-dark-border rounded-xl cursor-pointer hover:border-terracotta hover:bg-terracotta/5 transition-colors duration-200"
            >
              <svg className="w-8 h-8 text-brown/30 dark:text-cream/30 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm text-brown/60 dark:text-cream/60">
                <span className="text-terracotta font-medium">{t.admin.clickToUpload}</span> {t.admin.images}
              </span>
              <span className="text-xs text-brown/40 dark:text-cream/40 mt-1">{t.admin.imageFormats}</span>
            </label>
            {errors.images && (
              <p id="image-error" className="text-sm text-red-600 mt-1" role="alert">{errors.images}</p>
            )}
          </div>
        </FormSection>

        <FormSection title={t.admin.model3d}>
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
              className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-cream-dark dark:border-dark-border rounded-xl cursor-pointer hover:border-terracotta hover:bg-terracotta/5 transition-colors duration-200"
            >
              <svg className="w-8 h-8 text-brown/30 dark:text-cream/30 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
              </svg>
              {modelFile ? (
                <span className="text-sm text-brown dark:text-cream font-medium">{modelFile.name}</span>
              ) : (
                <>
                  <span className="text-sm text-brown/60 dark:text-cream/60">
                    <span className="text-terracotta font-medium">{t.admin.clickToUploadGlb}</span> {t.admin.glbFile}
                  </span>
                  <span className="text-xs text-brown/40 dark:text-cream/40 mt-1">{t.admin.glbDesc}</span>
                </>
              )}
            </label>
            {modelFile && (
              <button
                type="button"
                onClick={() => setModelFile(null)}
                className="mt-2 text-xs text-red-600 hover:text-red-700 font-medium"
              >
                {t.admin.removeModel}
              </button>
            )}
          </div>
        </FormSection>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/admin/products">
            <Button variant="ghost" type="button" disabled={submitting}>
              {t.admin.cancel}
            </Button>
          </Link>
          <Button variant="primary" type="submit" loading={submitting} size="lg">
            {t.admin.createProduct}
          </Button>
        </div>
      </form>
    </div>
  )
}
