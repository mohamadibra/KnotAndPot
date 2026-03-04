import Link from 'next/link'
import Image from 'next/image'

export function HeroSection() {
  return (
    <section
      className="relative min-h-screen -mt-16 md:-mt-20 flex items-center justify-center overflow-hidden"
      aria-label="Hero"
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-[#C47A5A]/20 via-[#FAF3E0] to-[#A3B18A]/20"
        aria-hidden="true"
      />

      {/* Decorative circles */}
      <div
        className="absolute top-20 right-10 w-64 h-64 bg-terracotta/10 rounded-full blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-20 left-10 w-80 h-80 bg-sage/10 rounded-full blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center animate-fade-in-up">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Image
            src="/logo.png"
            alt="Knot & Pot — Potted Bliss"
            width={300}
            height={400}
            className="h-[280px] md:h-[360px] w-auto object-contain"
            priority
          />
        </div>

        {/* Tagline */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif text-brown/80 italic leading-snug mb-6">
          Where every knot tells a story
          <br />
          and every pot holds a world.
        </h1>

        <p className="text-xl sm:text-2xl text-brown/70 font-sans max-w-2xl mx-auto leading-relaxed mb-10 text-balance">
          Discover handcrafted macramé, gypsum sculptures, and curated plant arrangements.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/shop" className="btn-primary text-base px-8 py-4 shadow-lg hover:shadow-terracotta/20 hover:shadow-xl transition-shadow">
            Explore Collection
          </Link>
          <Link href="/about" className="btn-secondary text-base px-8 py-4">
            Our Story
          </Link>
        </div>

        {/* Craft icons */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-8 text-center">
          {[
            { emoji: '🪢', label: 'Macramé Art' },
            { emoji: '🏺', label: 'Gypsum Pots' },
            { emoji: '🌿', label: 'Plant Arrangements' },
          ].map(({ emoji, label }) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <span className="text-3xl" aria-hidden="true">{emoji}</span>
              <span className="text-sm font-medium text-brown/60 uppercase tracking-wide">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll cue */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce"
        aria-hidden="true"
      >
        <span className="text-xs text-brown/40 uppercase tracking-widest">Scroll</span>
        <svg className="w-4 h-4 text-brown/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </section>
  )
}
