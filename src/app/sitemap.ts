import { MetadataRoute } from 'next'
import { getAdminDb } from '@/lib/firebaseAdmin'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://knotandpot.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const localePrefixes = ['en', 'ar']
  const staticRoutes: MetadataRoute.Sitemap = localePrefixes.flatMap((locale) => ([
    { url: `${APP_URL}/${locale}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${APP_URL}/${locale}/shop`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${APP_URL}/${locale}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${APP_URL}/${locale}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
  ]))

  try {
    const db = getAdminDb()
    const snap = await db
      .collection('products')
      .where('isPublished', '==', true)
      .get()

    const productRoutes: MetadataRoute.Sitemap = snap.docs.flatMap((doc) => (
      localePrefixes.map((locale) => ({
        url: `${APP_URL}/${locale}/shop/${doc.id}`,
        lastModified: doc.data().updatedAt?.toDate() ?? new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))
    ))

    return [...staticRoutes, ...productRoutes]
  } catch {
    return staticRoutes
  }
}
