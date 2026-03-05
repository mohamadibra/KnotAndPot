'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Product } from '@/types'
import { ImageGallery } from './ImageGallery'
import { ModelViewer } from './ModelViewer'
import { ProductCard } from './ProductCard'
import { formatPrice, categoryLabel, buildWhatsAppProductMessage } from '@/lib/utils'
import { useLanguage } from '@/contexts/LanguageContext'
import { useLocalizedPath } from '@/hooks/useLocalizedPath'

interface ProductDetailClientProps {
  product: Product
  relatedProducts: Product[]
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const [activeTab, setActiveTab] = useState<'photos' | '3d'>('photos')
  const { t, locale } = useLanguage()
  const to = useLocalizedPath()
  const whatsappUrl = buildWhatsAppProductMessage(
    product.name,
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+961XXXXXXXX',
    locale
  )

  return (
    <div>
      <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <ol className="flex items-center gap-2 text-sm text-brown/55 dark:text-cream/55" role="list">
          <li><Link href={to('/')} className="hover:text-terracotta transition-colors">{t.product.home}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={to('/shop')} className="hover:text-terracotta transition-colors">{t.product.shop}</Link></li>
          <li aria-hidden="true">/</li>
          <li className="text-brown dark:text-cream font-medium" aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-labelledby="product-name">
        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          <div>
            {product.modelUrl && (
              <div className="flex gap-2 mb-4" role="tablist" aria-label={t.product.photos}>
                <button
                  role="tab"
                  aria-selected={activeTab === 'photos'}
                  aria-controls="photos-panel"
                  onClick={() => setActiveTab('photos')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeTab === 'photos'
                      ? 'bg-terracotta text-white'
                      : 'bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-brown dark:text-cream hover:border-terracotta'
                  }`}
                >
                  {t.product.photos}
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === '3d'}
                  aria-controls="model-panel"
                  onClick={() => setActiveTab('3d')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    activeTab === '3d'
                      ? 'bg-terracotta text-white'
                      : 'bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border text-brown dark:text-cream hover:border-terracotta'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                  </svg>
                  {t.product['3dView']}
                </button>
              </div>
            )}

            <div id="photos-panel" role="tabpanel" hidden={activeTab !== 'photos'}>
              <ImageGallery images={product.images} productName={product.name} />
            </div>

            {product.modelUrl && (
              <div id="model-panel" role="tabpanel" hidden={activeTab !== '3d'}>
                <ModelViewer src={product.modelUrl} alt={`${t.product['3dView']} ${product.name}`} />
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <span className="inline-block px-3 py-1 text-xs font-medium bg-terracotta/10 text-terracotta rounded-full w-fit mb-4">
              {categoryLabel(product.category, locale)}
            </span>

            <h1 id="product-name" className="font-serif text-3xl md:text-4xl text-brown dark:text-cream leading-tight mb-3">
              {product.name}
            </h1>

            <p className="text-3xl font-semibold text-terracotta mb-6">
              {formatPrice(product.price, product.currency, locale)}
            </p>

            <div
              className="rich-text text-brown/80 dark:text-cream/80 leading-relaxed mb-8 flex-1"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />

            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-green-600 hover:bg-green-700 text-white rounded-full font-medium transition-colors text-base"
                aria-label={`${t.product.inquire}: ${product.name}`}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                {t.product.inquire}
              </a>

              <Link href={to('/contact')} className="flex items-center justify-center gap-2 w-full py-4 px-6 border-2 border-terracotta text-terracotta rounded-full font-medium hover:bg-terracotta hover:text-white transition-colors text-base">
                {t.product.sendMessage}
              </Link>
            </div>

            <div className="mt-6 pt-6 border-t border-cream-dark dark:border-dark-border text-sm text-brown/55 dark:text-cream/55">
              <span className="font-medium text-brown/75 dark:text-cream/75">{t.product.category} </span>
              <Link
                href={to(`/shop?category=${product.category}`)}
                className="hover:text-terracotta transition-colors"
              >
                {categoryLabel(product.category, locale)}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-cream-dark dark:border-dark-border" aria-labelledby="related-heading">
          <h2 id="related-heading" className="section-title mb-8">
            {t.product.relatedHeading}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
