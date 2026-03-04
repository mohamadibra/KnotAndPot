const testimonials = [
  {
    id: 1,
    name: 'Lara M.',
    location: 'Beirut',
    quote:
      'My macramé wall hanging from Knot & Pot has become the centerpiece of my living room. The quality and care in every knot is incredible.',
    rating: 5,
  },
  {
    id: 2,
    name: 'Sara K.',
    location: 'Dubai',
    quote:
      'I ordered a custom gypsum pot set as a gift. The packaging was beautiful, the craftsmanship impeccable. My friend was absolutely in love.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Nadia H.',
    location: 'Paris',
    quote:
      'The plant arrangement I received feels like a tiny jungle in a pot. It\'s been three months and everything is thriving. Highly recommend!',
    rating: 5,
  },
]

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-1" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-5 h-5 ${i < count ? 'text-terracotta' : 'text-cream-dark'}`}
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
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="testimonials-heading">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 id="testimonials-heading" className="section-title mb-3">
            What People Say
          </h2>
          <p className="section-subtitle max-w-xl mx-auto">
            Every piece carries a piece of us — and our customers feel it.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map(({ id, name, location, quote, rating }) => (
            <blockquote
              key={id}
              className="bg-white rounded-2xl p-8 shadow-sm border border-cream-dark hover:shadow-md transition-shadow"
            >
              <StarRating count={rating} />
              <p className="mt-4 text-brown/70 leading-relaxed italic text-base">
                &ldquo;{quote}&rdquo;
              </p>
              <footer className="mt-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-terracotta/20 flex items-center justify-center text-terracotta font-serif font-bold text-sm" aria-hidden="true">
                  {name[0]}
                </div>
                <div>
                  <cite className="not-italic text-brown font-semibold text-sm">{name}</cite>
                  <p className="text-brown/40 text-xs">{location}</p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}
