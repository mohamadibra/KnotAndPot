'use client'

import { useLanguage } from '@/contexts/LanguageContext'

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-5 h-5 ${i < count ? 'text-terracotta' : 'text-cream-dark dark:text-dark-border'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export function TestimonialsSection() {
  const { t } = useLanguage()

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="testimonials-heading">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 id="testimonials-heading" className="section-title mb-3">
            {t.testimonials.heading}
          </h2>
          <p className="section-subtitle max-w-xl mx-auto">
            {t.testimonials.subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {t.testimonials.reviews.map((review, index) => (
            <blockquote
              key={index}
              className="bg-white dark:bg-dark-card rounded-2xl p-8 shadow-sm border border-cream-dark dark:border-dark-border hover:shadow-md transition-shadow"
            >
              <StarRating count={5} />
              <p className="mt-4 text-brown/70 dark:text-cream/60 leading-relaxed italic text-base">
                &ldquo;{review.quote}&rdquo;
              </p>
              <footer className="mt-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-terracotta/20 flex items-center justify-center text-terracotta font-serif font-bold text-sm" aria-hidden="true">
                  {review.name[0]}
                </div>
                <div>
                  <cite className="not-italic text-brown dark:text-cream font-semibold text-sm">{review.name}</cite>
                  <p className="text-brown/40 dark:text-cream/30 text-xs">{review.location}</p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}
