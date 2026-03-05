import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { ProductDetailClient } from '@/components/product/ProductDetailClient'
import { Product } from '@/types'
import { getRequestLocale } from '@/lib/requestState'

interface PageProps {
  params: Promise<{ productId: string }>
}

async function getProduct(productId: string): Promise<Product | null> {
  try {
    const db = getAdminDb()
    const doc = await db.collection('products').doc(productId).get()
    if (!doc.exists) return null
    const data = doc.data()!
    if (!data.isPublished) return null
    return {
      id: doc.id,
      name: data.name,
      description: data.description,
      price: data.price,
      currency: data.currency || 'USD',
      category: data.category,
      images: data.images || [],
      modelUrl: data.modelUrl || null,
      isPublished: data.isPublished,
      isFeatured: data.isFeatured || false,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    }
  } catch {
    return null
  }
}

async function getRelatedProducts(category: string, excludeId: string): Promise<Product[]> {
  try {
    const db = getAdminDb()
    const snap = await db
      .collection('products')
      .where('isPublished', '==', true)
      .where('category', '==', category)
      .limit(5)
      .get()
    return snap.docs
      .filter((d) => d.id !== excludeId)
      .slice(0, 4)
      .map((d) => {
        const data = d.data()
        return {
          id: d.id,
          name: data.name,
          description: data.description,
          price: data.price,
          currency: data.currency || 'USD',
          category: data.category,
          images: data.images || [],
          modelUrl: data.modelUrl || null,
          isPublished: data.isPublished,
          isFeatured: data.isFeatured || false,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        }
      })
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await getRequestLocale()
  const { productId } = await params
  const product = await getProduct(productId)
  if (!product) {
    return { title: locale === 'ar' ? 'المنتج غير موجود' : 'Product Not Found' }
  }
  const description = product.description.replace(/<[^>]+>/g, '').slice(0, 160)
  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} | Knot & Pot`,
      description,
      images: product.images[0] ? [{ url: product.images[0] }] : [],
    },
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { productId } = await params
  const [product, relatedProducts] = await Promise.all([
    getProduct(productId),
    getProduct(productId).then((p) =>
      p ? getRelatedProducts(p.category, productId) : []
    ),
  ])

  if (!product) {
    notFound()
  }

  return <ProductDetailClient product={product} relatedProducts={relatedProducts} />
}
