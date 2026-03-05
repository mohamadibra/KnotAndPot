import type { Metadata } from 'next'
import { ShopPageClient } from '@/components/shop/ShopPageClient'
import { getRequestLocale } from '@/lib/requestState'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale()
  if (locale === 'ar') {
    return {
      title: 'المتجر',
      description:
        'تصفح مجموعة Knot & Pot من قطع المكرامية والجبس وتنسيقات النباتات المصنوعة يدويا.',
    }
  }
  return {
    title: 'Shop',
    description:
      'Browse Knot & Pot handcrafted macrame art, gypsum creations, and plant arrangements.',
  }
}

export default function ShopPage() {
  return <ShopPageClient />
}
