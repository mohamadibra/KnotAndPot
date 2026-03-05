import type { Metadata } from 'next'
import { AboutPageClient } from '@/components/about/AboutPageClient'
import { getRequestLocale } from '@/lib/requestState'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale()
  if (locale === 'ar') {
    return {
      title: 'عن Knot & Pot',
      description:
        'تعرف على قصة Knot & Pot، مشروع فني بدأ بالشغف بالحرفة والمواد الطبيعية والجمال الهادئ.',
    }
  }
  return {
    title: 'About Us',
    description:
      'Learn the story behind Knot and Pot, a passion project born from handcraft, natural materials, and slow-living aesthetics.',
  }
}

export default function AboutPage() {
  return <AboutPageClient />
}
