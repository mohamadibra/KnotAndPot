import type { Metadata } from 'next'
import { ScrollAnimator } from '@/components/ui/ScrollAnimator'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn the story behind Knot & Pot — a passion project born from love of handcraft, natural materials, and slow-living aesthetics.',
}

const processSteps = [
  {
    step: '01',
    title: 'Material Selection',
    description:
      'We source only premium natural cotton rope, high-grade gypsum, and healthy plant specimens from trusted local suppliers.',
  },
  {
    step: '02',
    title: 'Design & Sketching',
    description:
      'Each piece begins as a hand-drawn sketch. We spend time refining proportions, patterns, and textures before touching materials.',
  },
  {
    step: '03',
    title: 'Handcrafting',
    description:
      'Every knot is tied by hand, every mold poured with care, every plant trimmed and styled individually — no machines, no mass production.',
  },
  {
    step: '04',
    title: 'Quality Review',
    description:
      'Before packaging, each item is inspected for symmetry, finish, and structural integrity. Only perfect pieces leave our hands.',
  },
  {
    step: '05',
    title: 'Careful Packaging',
    description:
      'We use eco-friendly wrapping and take extra care with fragile pieces to ensure they arrive exactly as intended.',
  },
  {
    step: '06',
    title: 'Delivered with Love',
    description:
      'Every order ships with a handwritten note. Because to us, every customer is part of the Knot & Pot family.',
  },
]

const values = [
  {
    icon: '🌿',
    title: 'Natural & Sustainable',
    description: 'We prioritize natural materials and minimal waste in every step of our process.',
  },
  {
    icon: '🤲',
    title: 'Truly Handmade',
    description: 'No shortcuts, no automation — every item is crafted by human hands with human care.',
  },
  {
    icon: '✨',
    title: 'Intentional Beauty',
    description: 'We believe in objects that bring calm and joy to everyday spaces.',
  },
  {
    icon: '🏡',
    title: 'Made for Homes',
    description: 'Designed to feel at home — in your home — from day one.',
  },
]

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="py-24 px-4 bg-gradient-to-br from-terracotta/10 to-sage/10" aria-labelledby="about-heading">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block px-4 py-1.5 mb-6 text-xs font-medium tracking-widest uppercase bg-terracotta/10 text-terracotta rounded-full border border-terracotta/20">
            Our Story
          </span>
          <h1 id="about-heading" className="text-4xl md:text-6xl font-serif text-brown mb-6">
            Born from a love of craft
          </h1>
          <p className="text-lg text-brown/60 leading-relaxed max-w-2xl mx-auto">
            Knot &amp; Pot began as a small corner of a home studio, where curiosity met cotton rope and
            gypsum molds. What started as a hobby quickly became a calling — to bring warmth, texture,
            and living beauty into people&apos;s spaces.
          </p>
        </div>
      </section>

      {/* Brand Story */}
      <ScrollAnimator>
        <section className="py-20 px-4" aria-labelledby="story-heading">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 id="story-heading" className="section-title mb-5">
                  A passion project that became a brand
                </h2>
                <div className="space-y-4 text-brown/70 leading-relaxed">
                  <p>
                    It started with a single macramé wall hanging — made for my own living room because I
                    couldn&apos;t find anything that felt right in stores. Friends kept asking where I bought it.
                    When I told them I made it, the reaction was always the same: &ldquo;Can you make one for me?&rdquo;
                  </p>
                  <p>
                    That&apos;s how Knot &amp; Pot was born. A few months later, gypsum pots joined the
                    collection — because every macramé hanger needs something beautiful to hold. Then came
                    the plants, because what&apos;s a pot without life inside it?
                  </p>
                  <p>
                    Today, every piece in our collection is still made by hand, one at a time, with the same
                    care and intention as that very first wall hanging.
                  </p>
                </div>
                <Link href="/shop" className="btn-primary mt-8 inline-block">
                  Shop the Collection
                </Link>
              </div>

              {/* Studio visual placeholder */}
              <div className="relative">
                <div className="aspect-[4/5] rounded-3xl bg-gradient-to-br from-terracotta/20 via-cream to-sage/20 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-8xl block mb-4" aria-hidden="true">🏺</span>
                    <p className="text-brown/40 text-sm">Workshop photo coming soon</p>
                  </div>
                </div>
                <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-terracotta/10 rounded-2xl" aria-hidden="true" />
                <div className="absolute -top-4 -left-4 w-20 h-20 bg-sage/20 rounded-2xl" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </ScrollAnimator>

      {/* Values */}
      <ScrollAnimator>
        <section className="py-20 bg-white px-4" aria-labelledby="values-heading">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 id="values-heading" className="section-title mb-3">
                What We Stand For
              </h2>
              <p className="section-subtitle max-w-xl mx-auto">
                Our values are woven into every piece we make.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map(({ icon, title, description }) => (
                <div key={title} className="text-center p-6 rounded-2xl bg-cream border border-cream-dark hover:shadow-sm hover:-translate-y-0.5 transition-all">
                  <span className="text-4xl block mb-4" aria-hidden="true">{icon}</span>
                  <h3 className="font-serif text-lg text-brown font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-brown/60 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollAnimator>

      {/* Process */}
      <ScrollAnimator>
        <section className="py-20 px-4" aria-labelledby="process-heading">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 id="process-heading" className="section-title mb-3">
                How We Make It
              </h2>
              <p className="section-subtitle max-w-xl mx-auto">
                From raw materials to your doorstep — a process guided by patience and passion.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {processSteps.map(({ step, title, description }) => (
                <div key={step} className="relative p-7 rounded-2xl bg-white border border-cream-dark hover:border-terracotta/30 transition-colors">
                  <span className="text-5xl font-serif font-bold text-terracotta/10 block mb-3" aria-hidden="true">
                    {step}
                  </span>
                  <h3 className="font-serif text-lg text-brown font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-brown/60 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollAnimator>

      {/* CTA */}
      <ScrollAnimator>
        <section className="py-20 px-4 bg-brown text-cream">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl mb-4">
              Want something custom?
            </h2>
            <p className="text-cream/60 mb-8 text-lg">
              We love creating bespoke pieces. Reach out and let&apos;s talk about bringing your vision to life.
            </p>
            <Link href="/contact" className="btn-primary text-lg px-8 py-4 inline-block">
              Get in Touch
            </Link>
          </div>
        </section>
      </ScrollAnimator>
    </div>
  )
}
