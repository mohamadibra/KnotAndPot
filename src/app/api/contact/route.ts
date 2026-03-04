import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { verifyAdmin } from '@/lib/apiHelpers'
import type { ContactMessage } from '@/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value)
}

function docToMessage(
  doc: FirebaseFirestore.DocumentSnapshot
): ContactMessage & { createdAt: string } {
  const data = doc.data() as Omit<ContactMessage, 'id'>
  return {
    ...data,
    id: doc.id,
    createdAt:
      data.createdAt && typeof (data.createdAt as { toDate?: unknown }).toDate === 'function'
        ? (data.createdAt as FirebaseFirestore.Timestamp).toDate().toISOString()
        : (data.createdAt as Date).toISOString(),
  } as ContactMessage & { createdAt: string }
}

// ---------------------------------------------------------------------------
// GET /api/contact  (admin only)
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const adminCheck = await verifyAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = getAdminDb()
    const snapshot = await db
      .collection('contactMessages')
      .orderBy('createdAt', 'desc')
      .get()

    const messages = snapshot.docs.map(docToMessage)

    return NextResponse.json({ messages, total: messages.length })
  } catch (error) {
    console.error('[GET /api/contact] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    )
  }
}

// ---------------------------------------------------------------------------
// POST /api/contact  (public)
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    let body: Record<string, unknown>
    try {
      body = (await request.json()) as Record<string, unknown>
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const { name, email, subject, message } = body

    // Validate presence
    if (
      typeof name !== 'string' || name.trim() === '' ||
      typeof email !== 'string' || email.trim() === '' ||
      typeof subject !== 'string' || subject.trim() === '' ||
      typeof message !== 'string' || message.trim() === ''
    ) {
      return NextResponse.json(
        { error: 'All fields are required: name, email, subject, message' },
        { status: 400 }
      )
    }

    // Validate email format
    if (!isValidEmail(email.trim())) {
      return NextResponse.json(
        { error: 'Invalid email address format' },
        { status: 400 }
      )
    }

    const db = getAdminDb()
    const messageData: Omit<ContactMessage, 'id' | 'createdAt'> & {
      createdAt: FirebaseFirestore.FieldValue
    } = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      isRead: false,
      createdAt: FieldValue.serverTimestamp(),
    }

    await db.collection('contactMessages').add(messageData)

    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/contact] Error:', error)
    return NextResponse.json(
      { error: 'Failed to submit contact message' },
      { status: 500 }
    )
  }
}
