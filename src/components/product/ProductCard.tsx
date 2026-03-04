import Image from 'next/image'
import Link from 'next/link'
import { Product } from '@/types'
import { formatPrice, categoryLabel } from '@/lib/utils'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const thumbnail = product.images[0] || '/placeholder.jpg'

  return (
    <article className="card ring-1 ring-cream-dark group cursor-pointer">
      <Link href={`/shop/${product.id}`} aria-label={`View ${product.name}`}>
        <div className="relative aspect-square overflow-hidden bg-cream">
          <Image
            src={thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {/* Category tag */}
          <span className="absolute top-3 left-3 px-2 py-1 text-xs font-medium bg-cream/90 text-terracotta rounded-full">
            {categoryLabel(product.category)}
          </span>
          {/* 3D badge */}
          {product.modelUrl && (
            <span className="absolute top-3 right-3 px-2 py-1 text-xs font-medium bg-sage text-white rounded-full">
              3D
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-serif text-base md:text-lg text-brown font-medium leading-snug line-clamp-2 group-hover:text-terracotta transition-colors">
            {product.name}
          </h3>
          <p className="mt-1 text-terracotta font-semibold text-lg">
            {formatPrice(product.price, product.currency)}
          </p>
          <span className="mt-3 btn-secondary text-sm py-2 block text-center">
            View Details
          </span>
        </div>
      </Link>
    </article>
  )
}
