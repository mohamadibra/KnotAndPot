import { NextRequest, NextResponse } from 'next/server'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { verifyAdmin } from '@/lib/apiHelpers'
import type { ProductCategory } from '@/types'

// ---------------------------------------------------------------------------
// Shape of the response payload
// ---------------------------------------------------------------------------

interface AdminStats {
  totalProducts: number
  publishedProducts: number
  draftProducts: number
  totalMessages: number
  unreadMessages: number
  productsByCategory: Record<ProductCategory, number>
}

// ---------------------------------------------------------------------------
// GET /api/admin/stats  (admin only)
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const adminCheck = await verifyAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = getAdminDb()

    // Run all queries concurrently for efficiency
    const [
      allProductsSnap,
      publishedSnap,
      macrameSnap,
      gypsumSnap,
      plantsSnap,
      allMessagesSnap,
      unreadSnap,
    ] = await Promise.all([
      db.collection('products').count().get(),
      db.collection('products').where('isPublished', '==', true).count().get(),
      db.collection('products').where('category', '==', 'macrame').count().get(),
      db.collection('products').where('category', '==', 'gypsum').count().get(),
      db.collection('products').where('category', '==', 'plants').count().get(),
      db.collection('contactMessages').count().get(),
      db.collection('contactMessages').where('isRead', '==', false).count().get(),
    ])

    const totalProducts = allProductsSnap.data().count
    const publishedProducts = publishedSnap.data().count
    const draftProducts = totalProducts - publishedProducts
    const totalMessages = allMessagesSnap.data().count
    const unreadMessages = unreadSnap.data().count

    const stats: AdminStats = {
      totalProducts,
      publishedProducts,
      draftProducts,
      totalMessages,
      unreadMessages,
      productsByCategory: {
        macrame: macrameSnap.data().count,
        gypsum: gypsumSnap.data().count,
        plants: plantsSnap.data().count,
      },
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('[GET /api/admin/stats] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch admin statistics' },
      { status: 500 }
    )
  }
}
