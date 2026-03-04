import type { Metadata } from 'next'
import Link from 'next/link'
import { HeroSection } from '@/components/home/HeroSection'
import { FeaturedProducts } from '@/components/home/FeaturedProducts'
import { CraftSection } from '@/components/home/CraftSection'
import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { ScrollAnimator } from '@/components/ui/ScrollAnimator'

export const metadata: Metadata = {
  title: 'Knot & Pot — Handcrafted with Soul',
  description:
    'Discover handcrafted macramé art, gypsum pots & sculptures, and curated plant arrangements from Knot & Pot.',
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
