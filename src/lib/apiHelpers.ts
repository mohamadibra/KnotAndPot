/**
 * Shared helpers for API route handlers.
 * Provides admin authentication verification used across all protected routes.
 */

import { NextRequest } from 'next/server'
import { getAdminAuth, getAdminDb } from '@/lib/firebaseAdmin'

export interface AdminVerificationResult {
  isAdmin: boolean
  uid?: string
  email?: string
}

/**
 * Extracts the Bearer token from the Authorization header, verifies it with
 * Firebase Admin Auth, and checks whether the authenticated user is listed in
 * the adminUsers Firestore collection (or the ADMIN_WHITELISTED_EMAILS env var).
 */
export async function verifyAdmin(
  request: NextRequest
): Promise<AdminVerificationResult> {
  const authHeader = request.headers.get('Authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { isAdmin: false }
  }

  const token = authHeader.slice(7)

  let decodedToken: Awaited<
    ReturnType<ReturnType<typeof getAdminAuth>['verifyIdToken']>
  >

  try {
    decodedToken = await getAdminAuth().verifyIdToken(token)
  } catch {
    return { isAdmin: false }
  }

  const uid = decodedToken.uid
  const email = decodedToken.email

  if (!email) {
    return { isAdmin: false }
  }

  const db = getAdminDb()

  // Primary check: document keyed by UID in adminUsers collection
  const adminDocByUid = await db.collection('adminUsers').doc(uid).get()
  if (adminDocByUid.exists) {
    return { isAdmin: true, uid, email }
  }

  // Secondary check: document with matching email field
  const adminQuery = await db
    .collection('adminUsers')
    .where('email', '==', email)
    .limit(1)
    .get()

  if (!adminQuery.empty) {
    return { isAdmin: true, uid, email }
  }

  // Tertiary check: ADMIN_WHITELISTED_EMAILS environment variable
  const whitelistedEmails = (process.env.ADMIN_WHITELISTED_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean)

  if (whitelistedEmails.includes(email)) {
    return { isAdmin: true, uid, email }
  }

  return { isAdmin: false }
}
