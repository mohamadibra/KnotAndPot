import type { Metadata } from 'next'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturedProducts } from '@/components/home/FeaturedProducts'
import { CraftSection } from '@/components/home/CraftSection'
import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { ScrollAnimator } from '@/components/ui/ScrollAnimator'
import { getRequestLocale } from '@/lib/requestState'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale()

  if (locale === 'ar') {
    return {
      title: 'Knot & Pot - حِرف يدوية بروح فنية',
      description:
        'اكتشف فن المكرامية، منحوتات الجبس، وتنسيقات النباتات المصنوعة يدويا من Knot & Pot.',
    }
  }

  return {
    title: 'Knot & Pot - Handcrafted with Soul',
    description:
      'Discover handcrafted macrame art, gypsum pots and sculptures, and curated plant arrangements from Knot & Pot.',
  }
}

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <ScrollAnimator>
        <FeaturedProducts />
      </ScrollAnimator>

      <ScrollAnimator>
        <CraftSection />
      </ScrollAnimator>

      <ScrollAnimator>
        <TestimonialsSection />
      </ScrollAnimator>
    </>
  )
}
