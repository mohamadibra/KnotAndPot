import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { uploadFile } from '@/lib/storage'
import { verifyAdmin } from '@/lib/apiHelpers'
import type { Product, ProductCategory } from '@/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const VALID_CATEGORIES: ProductCategory[] = ['macrame', 'gypsum', 'plants']

function isValidCategory(value: string): value is ProductCategory {
  return (VALID_CATEGORIES as string[]).includes(value)
}

/**
 * Converts a Firestore document snapshot to a plain Product object.
 * Firestore Timestamps are serialised to ISO strings so they survive JSON
 * serialisation without loss of data.
 */
function docToProduct(
  doc: FirebaseFirestore.DocumentSnapshot
): Product & { createdAt: string; updatedAt: string } {
  const data = doc.data() as Omit<Product, 'id'>
  return {
    ...data,
    id: doc.id,
    createdAt:
      data.createdAt && typeof (data.createdAt as { toDate?: unknown }).toDate === 'function'
        ? (data.createdAt as FirebaseFirestore.Timestamp).toDate().toISOString()
        : (data.createdAt as Date).toISOString(),
    updatedAt:
      data.updatedAt && typeof (data.updatedAt as { toDate?: unknown }).toDate === 'function'
        ? (data.updatedAt as FirebaseFirestore.Timestamp).toDate().toISOString()
        : (data.updatedAt as Date).toISOString(),
  } as Product & { createdAt: string; updatedAt: string }
}

// ---------------------------------------------------------------------------
// GET /api/products
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const categoryParam = searchParams.get('category') ?? 'all'
    const sort = searchParams.get('sort') ?? 'newest'
    const limitParam = parseInt(searchParams.get('limit') ?? '12', 10)
    const adminParam = searchParams.get('admin') === 'true'

    const limit = Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 12

    // When admin mode is requested, verify the caller is an admin
    let isAdmin = false
    if (adminParam) {
      const adminCheck = await verifyAdmin(request)
      isAdmin = adminCheck.isAdmin
    }

    const db = getAdminDb()
    let query: FirebaseFirestore.Query = db.collection('products')

    // Only return published products to non-admin callers
    if (!isAdmin) {
      query = query.where('isPublished', '==', true)
    }

    // Category filter
    if (categoryParam !== 'all') {
      if (!isValidCategory(categoryParam)) {
        return NextResponse.json(
          { error: 'Invalid category. Must be one of: macrame, gypsum, plants, all' },
          { status: 400 }
        )
      }
      query = query.where('category', '==', categoryParam)
    }

    // Sorting
    switch (sort) {
      case 'price-asc':
        query = query.orderBy('price', 'asc')
        break
      case 'price-desc':
        query = query.orderBy('price', 'desc')
        break
      case 'newest':
      default:
        query = query.orderBy('createdAt', 'desc')
        break
    }

    query = query.limit(limit)

    const snapshot = await query.get()
    const products = snapshot.docs.map(docToProduct)

    return NextResponse.json({ products, total: products.length })
  } catch (error) {
    console.error('[GET /api/products] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

// ---------------------------------------------------------------------------
// POST /api/products
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const adminCheck = await verifyAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()

    // --- Required text fields ---
    const name = formData.get('name')
    const description = formData.get('description')
    const priceRaw = formData.get('price')
    const currency = formData.get('currency')
    const category = formData.get('category')
    const isPublishedRaw = formData.get('isPublished')
    const isFeaturedRaw = formData.get('isFeatured')

    if (
      typeof name !== 'string' || name.trim() === '' ||
      typeof description !== 'string' ||
      typeof priceRaw !== 'string' ||
      typeof currency !== 'string' || currency.trim() === '' ||
      typeof category !== 'string'
    ) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description, price, currency, category' },
        { status: 400 }
      )
    }

    if (!isValidCategory(category)) {
      return NextResponse.json(
        { error: 'Invalid category. Must be one of: macrame, gypsum, plants' },
        { status: 400 }
      )
    }

    const price = parseFloat(priceRaw)
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: 'price must be a non-negative number' },
        { status: 400 }
      )
    }

    const isPublished = isPublishedRaw === 'true'
    const isFeatured = isFeaturedRaw === 'true'

    // --- Generate Firestore document ID upfront so we can use it in GCS paths ---
    const db = getAdminDb()
    const productRef = db.collection('products').doc()
    const productId = productRef.id

    // --- Image uploads ---
    const imageFiles = formData.getAll('images').filter((v): v is File => v instanceof File)
    const imageUrls: string[] = []

    for (let i = 0; i < imageFiles.length; i++) {
      const imageFile = imageFiles[i]
      const arrayBuffer = await imageFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const destination = `products/${productId}/image-${i}.webp`
      const url = await uploadFile(buffer, destination, imageFile.type || 'image/webp')
      imageUrls.push(url)
    }

    // --- Optional model file upload ---
    let modelUrl: string | null = null
    const modelFile = formData.get('modelFile')
    if (modelFile instanceof File && modelFile.size > 0) {
      const arrayBuffer = await modelFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const destination = `products/${productId}/model.glb`
      modelUrl = await uploadFile(buffer, destination, 'model/gltf-binary')
    }

    // --- Save to Firestore ---
    const now = FieldValue.serverTimestamp()
    const productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & {
      createdAt: FirebaseFirestore.FieldValue
      updatedAt: FirebaseFirestore.FieldValue
    } = {
      name: name.trim(),
      description,
      price,
      currency: currency.trim(),
      category,
      images: imageUrls,
      modelUrl,
      isPublished,
      isFeatured,
      createdAt: now,
      updatedAt: now,
    }

    await productRef.set(productData)

    const createdDoc = await productRef.get()
    const createdProduct = docToProduct(createdDoc)

    return NextResponse.json({ product: createdProduct }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/products] Error:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
