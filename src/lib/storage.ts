import { Storage } from '@google-cloud/storage'

let storage: Storage | null = null

function getStorage(): Storage {
  if (!storage) {
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n')
    storage = new Storage({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      credentials: {
        client_email: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        private_key: privateKey,
      },
    })
  }
  return storage
}

const BUCKET_NAME = process.env.GCS_BUCKET_NAME || 'knot-and-pot-bucket'

export async function uploadFile(
  buffer: Buffer,
  destination: string,
  contentType: string
): Promise<string> {
  const gcs = getStorage()
  const bucket = gcs.bucket(BUCKET_NAME)
  const file = bucket.file(destination)

  await file.save(buffer, {
    metadata: { contentType },
    public: true,
    resumable: false,
  })

  return `https://storage.googleapis.com/${BUCKET_NAME}/${destination}`
}

export async function deleteFile(destination: string): Promise<void> {
  const gcs = getStorage()
  const bucket = gcs.bucket(BUCKET_NAME)
  const file = bucket.file(destination)

  const [exists] = await file.exists()
  if (exists) {
    await file.delete()
  }
}

export function extractGCSPath(url: string): string {
  const prefix = `https://storage.googleapis.com/${BUCKET_NAME}/`
  if (url.startsWith(prefix)) {
    return url.slice(prefix.length)
  }
  return url
}

export async function deleteProductFiles(productId: string): Promise<void> {
  const gcs = getStorage()
  const bucket = gcs.bucket(BUCKET_NAME)
  const [files] = await bucket.getFiles({ prefix: `products/${productId}/` })
  await Promise.all(files.map((f) => f.delete()))
}
