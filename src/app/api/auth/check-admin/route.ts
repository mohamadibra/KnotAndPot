import { NextRequest, NextResponse } from 'next/server'
import { getAdminAuth } from '@/lib/firebaseAdmin'
import { getAdminDb } from '@/lib/firebaseAdmin'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const authHeader = request.headers.get('Authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ isAdmin: false }, { status: 401 })
    }

    const token = authHeader.slice(7)

    let decodedToken
    try {
      decodedToken = await getAdminAuth().verifyIdToken(token)
    } catch {
      return NextResponse.json({ isAdmin: false }, { status: 401 })
    }

    const uid = decodedToken.uid
    const email = decodedToken.email

    if (!email) {
      return NextResponse.json({ isAdmin: false })
    }

    const db = getAdminDb()

    // Check by UID document in adminUsers collection
    const adminDocByUid = await db.collection('adminUsers').doc(uid).get()
    if (adminDocByUid.exists) {
      return NextResponse.json({ isAdmin: true })
    }

    // Fallback: check by email field in adminUsers collection
    const adminQuery = await db
      .collection('adminUsers')
      .where('email', '==', email)
      .limit(1)
      .get()

    if (!adminQuery.empty) {
      return NextResponse.json({ isAdmin: true })
    }

    // Also check ADMIN_WHITELISTED_EMAILS env var as a secondary guard
    const whitelistedEmails = (process.env.ADMIN_WHITELISTED_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean)

    if (whitelistedEmails.includes(email)) {
      return NextResponse.json({ isAdmin: true })
    }

    return NextResponse.json({ isAdmin: false })
  } catch (error) {
    console.error('[check-admin] Unexpected error:', error)
    return NextResponse.json(
      { isAdmin: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
