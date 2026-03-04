import { NextRequest, NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/apiHelpers'
import { uploadFile } from '@/lib/storage'

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const adminCheck = await verifyAdmin(request)
    if (!adminCheck.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()

    const file = formData.get('file')
    const path = formData.get('path')

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Missing or invalid "file" field' },
        { status: 400 }
      )
    }

    if (!path || typeof path !== 'string' || path.trim() === '') {
      return NextResponse.json(
        { error: 'Missing or invalid "path" field' },
        { status: 400 }
      )
    }

    const destination = path.trim()
    const contentType = file.type || 'application/octet-stream'

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const url = await uploadFile(buffer, destination, contentType)

    return NextResponse.json({ url }, { status: 200 })
  } catch (error) {
    console.error('[upload] Error uploading file:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}
