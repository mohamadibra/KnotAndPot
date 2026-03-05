'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useLanguage } from '@/contexts/LanguageContext'

interface ImageGalleryProps {
  images: string[]
  productName: string
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const { t } = useLanguage()

  if (images.length === 0) {
    return (
      <div className="aspect-square rounded-2xl bg-cream-dark dark:bg-dark-surface flex items-center justify-center">
        <span className="text-brown/45 dark:text-cream/50 text-sm">{t.product.noImage}</span>
      </div>
    )
  }

  const handlePrev = () => setActiveIndex((i) => (i === 0 ? images.length - 1 : i - 1))
  const handleNext = () => setActiveIndex((i) => (i === images.length - 1 ? 0 : i + 1))

  return (
    <div className="space-y-3">
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-cream-dark dark:bg-dark-surface group">
        <Image
          src={images[activeIndex]}
          alt={`${productName} image ${activeIndex + 1}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority={activeIndex === 0}
        />

        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-dark-card/80 text-brown dark:text-cream hover:bg-white dark:hover:bg-dark-card transition-colors shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
              aria-label={t.product.previousImage}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-dark-card/80 text-brown dark:text-cream hover:bg-white dark:hover:bg-dark-card transition-colors shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
              aria-label={t.product.nextImage}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i === activeIndex ? 'bg-terracotta' : 'bg-white/60'
                }`}
                aria-label={`${t.product.goToImage} ${i + 1}`}
                aria-current={i === activeIndex ? 'true' : undefined}
              />
            ))}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1" role="list" aria-label={t.product.photos}>
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${
                i === activeIndex ? 'border-terracotta' : 'border-transparent hover:border-terracotta/40'
              }`}
              aria-label={`${t.product.viewImage} ${i + 1}`}
              aria-pressed={i === activeIndex}
            >
              <Image
                src={src}
                alt={`${productName} thumbnail ${i + 1}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
