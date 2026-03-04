import Link from 'next/link'

const crafts = [
  {
    slug: 'macrame',
    emoji: '🪢',
    title: 'Macramé Art',
    description:
      'Wall hangings, plant hangers, curtains, and keychains — each piece knotted by hand with premium natural cotton rope.',
    color: 'bg-terracotta/10 border-terracotta/20',
    textColor: 'text-terracotta',
  },
  {
    slug: 'gypsum',
    emoji: '🏺',
    title: 'Gypsum Pots',
    description:
      'Decorative pots, candle holders, trays, and custom sculptures cast in fine gypsum and hand-finished with earthy tones.',
    color: 'bg-sage/10 border-sage/20',
    textColor: 'text-sage-dark',
  },
  {
    slug: 'plants',
    emoji: '🌿',
    title: 'Plant Arrangements',
    description:
      'Curated living arrangements where handcrafted pots and macramé holders become the perfect home for thriving plants.',
    color: 'bg-cream-dark/60 border-cream-dark',
    textColor: 'text-brown',
  },
]

export function CraftSection() {
  return (
    <section className="py-20 bg-white" aria-labelledby="craft-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 id="craft-heading" className="section-title mb-3">
            Our Craft
          </h2>
          <p className="section-subtitle max-w-xl mx-auto">
            Three artisan disciplines, one cohesive vision — beauty that lives in the details.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {crafts.map(({ slug, emoji, title, description, color, textColor }) => (
            <Link
              key={slug}
              href={`/shop?category=${slug}`}
              className={`card border p-10 hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${color} group`}
              aria-label={`Browse ${title}`}
            >
              <span className="text-6xl block mb-5" aria-hidden="true">{emoji}</span>
              <h3 className={`font-serif text-xl font-semibold mb-3 ${textColor} group-hover:underline`}>
                {title}
              </h3>
              <p className="text-brown/60 text-sm leading-relaxed">{description}</p>
              <span className={`mt-5 inline-flex items-center gap-1 text-sm font-semibold ${textColor}`}>
                Browse collection
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
