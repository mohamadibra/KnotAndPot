import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { uploadFile, deleteFile, deleteProductFiles, extractGCSPath } from '@/lib/storage'
import { verifyAdmin } from '@/lib/apiHelpers'
import type { Product, ProductCategory } from '@/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const VALID_CATEGORIES: ProductCategory[] = ['macrame', 'gypsum', 'plants']

function isValidCategory(value: string): value is ProductCategory {
  return (VALID_CATEGORIES as string[]).includes(value)
}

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
// GET /api/products/[id]
// ---------------------------------------------------------------------------

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    const adminCheck = await verifyAdmin(request)
    const isAdmin = adminCheck.isAdmin

    const db = getAdminDb()
    const doc = await db.collection('products').doc(id).get()

    if (!doc.exists) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const product = docToProduct(doc)

    // Non-admin callers cannot access unpublished products
    if (!isAdmin && !product.isPublished) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ product })
  } catch (error) {
    console.error('[GET /api/products/[id]] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    )
  }
}

// ---------------------------------------------------------------------------
// PUT /api/products/[id]
// ---------------------------------------------------------------------------

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const adminCheck = await verifyAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    const db = getAdminDb()
    const existingDoc = await db.collection('products').doc(id).get()
    if (!existingDoc.exists) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const existingProduct = docToProduct(existingDoc)

    const formData = await request.formData()

    // --- Text fields (fall back to existing values if omitted) ---
    const nameRaw = formData.get('name')
    const descriptionRaw = formData.get('description')
    const priceRaw = formData.get('price')
    const currencyRaw = formData.get('currency')
    const categoryRaw = formData.get('category')
    const isPublishedRaw = formData.get('isPublished')
    const isFeaturedRaw = formData.get('isFeatured')
    const existingImagesRaw = formData.get('existingImages')

    const name =
      typeof nameRaw === 'string' && nameRaw.trim() !== ''
        ? nameRaw.trim()
        : existingProduct.name

    const description =
      typeof descriptionRaw === 'string'
        ? descriptionRaw
        : existingProduct.description

    const price =
      typeof priceRaw === 'string'
        ? parseFloat(priceRaw)
        : existingProduct.price

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: 'price must be a non-negative number' },
        { status: 400 }
      )
    }

    const currency =
      typeof currencyRaw === 'string' && currencyRaw.trim() !== ''
        ? currencyRaw.trim()
        : existingProduct.currency

    const category: ProductCategory =
      typeof categoryRaw === 'string' && isValidCategory(categoryRaw)
        ? categoryRaw
        : existingProduct.category

    if (typeof categoryRaw === 'string' && !isValidCategory(categoryRaw)) {
      return NextResponse.json(
        { error: 'Invalid category. Must be one of: macrame, gypsum, plants' },
        { status: 400 }
      )
    }

    const isPublished =
      isPublishedRaw !== null ? isPublishedRaw === 'true' : existingProduct.isPublished

    const isFeatured =
      isFeaturedRaw !== null ? isFeaturedRaw === 'true' : existingProduct.isFeatured

    // --- Determine which existing images to keep ---
    let imagesToKeep: string[] = existingProduct.images
    if (typeof existingImagesRaw === 'string') {
      try {
        const parsed: unknown = JSON.parse(existingImagesRaw)
        if (Array.isArray(parsed) && parsed.every((v) => typeof v === 'string')) {
          imagesToKeep = parsed as string[]
        }
      } catch {
        return NextResponse.json(
          { error: 'existingImages must be a valid JSON array of URL strings' },
          { status: 400 }
        )
      }
    }

    // Delete images that were removed
    const removedImages = existingProduct.images.filter(
      (url) => !imagesToKeep.includes(url)
    )
    await Promise.all(
      removedImages.map((url) => deleteFile(extractGCSPath(url)))
    )

    // --- Upload new images ---
    const newImageFiles = formData
      .getAll('images')
      .filter((v): v is File => v instanceof File)

    const newImageUrls: string[] = []
    const existingImageCount = imagesToKeep.length

    for (let i = 0; i < newImageFiles.length; i++) {
      const imageFile = newImageFiles[i]
      const arrayBuffer = await imageFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const destination = `products/${id}/image-${existingImageCount + i}.webp`
      const url = await uploadFile(buffer, destination, imageFile.type || 'image/webp')
      newImageUrls.push(url)
    }

    const finalImages = [...imagesToKeep, ...newImageUrls]

    // --- Optional model file ---
    let modelUrl: string | null = existingProduct.modelUrl

    const modelFile = formData.get('modelFile')
    if (modelFile instanceof File && modelFile.size > 0) {
      // Replace existing model if present
      if (existingProduct.modelUrl) {
        await deleteFile(extractGCSPath(existingProduct.modelUrl))
      }
      const arrayBuffer = await modelFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const destination = `products/${id}/model.glb`
      modelUrl = await uploadFile(buffer, destination, 'model/gltf-binary')
    }

    // Support explicit removal of model by sending modelFile field as empty string
    const modelFileRaw = formData.get('modelFile')
    if (typeof modelFileRaw === 'string' && modelFileRaw === '') {
      if (existingProduct.modelUrl) {
        await deleteFile(extractGCSPath(existingProduct.modelUrl))
      }
      modelUrl = null
    }

    // --- Update Firestore ---
    const updateData: Partial<Omit<Product, 'id' | 'createdAt'>> & {
      updatedAt: FirebaseFirestore.FieldValue
    } = {
      name,
      description,
      price,
      currency,
      category,
      images: finalImages,
      modelUrl,
      isPublished,
      isFeatured,
      updatedAt: FieldValue.serverTimestamp(),
    }

    await db.collection('products').doc(id).update(updateData)

    const updatedDoc = await db.collection('products').doc(id).get()
    const updatedProduct = docToProduct(updatedDoc)

    return NextResponse.json({ product: updatedProduct })
  } catch (error) {
    console.error('[PUT /api/products/[id]] Error:', error)
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/products/[id]
// ---------------------------------------------------------------------------

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const adminCheck = await verifyAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    const db = getAdminDb()
    const doc = await db.collection('products').doc(id).get()

    if (!doc.exists) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    // Delete all GCS files for this product first, then remove the Firestore document
    await deleteProductFiles(id)
    await db.collection('products').doc(id).delete()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/products/[id]] Error:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
