'use client'

import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { useLocalizedPath } from '@/hooks/useLocalizedPath'

export function CraftSection() {
  const { t } = useLanguage()
  const to = useLocalizedPath()

  const crafts = [
    {
      slug: 'macrame',
      emoji: '🪢',
      title: t.craft.macrameTitle,
      description: t.craft.macrameDesc,
      color: 'bg-terracotta/10 border-terracotta/20 dark:bg-terracotta/5 dark:border-terracotta/10',
      textColor: 'text-terracotta',
    },
    {
      slug: 'gypsum',
      emoji: '🏺',
      title: t.craft.gypsumTitle,
      description: t.craft.gypsumDesc,
      color: 'bg-sage/10 border-sage/20 dark:bg-sage/5 dark:border-sage/10',
      textColor: 'text-sage-dark dark:text-sage-light',
    },
    {
      slug: 'plants',
      emoji: '🌿',
      title: t.craft.plantsTitle,
      description: t.craft.plantsDesc,
      color: 'bg-cream-dark/60 border-cream-dark dark:bg-dark-card dark:border-dark-border',
      textColor: 'text-brown dark:text-cream',
    },
  ]

  return (
    <section className="py-20 bg-white/40 dark:bg-dark-surface/40" aria-labelledby="craft-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 id="craft-heading" className="section-title mb-3">
            {t.craft.heading}
          </h2>
          <p className="section-subtitle max-w-xl mx-auto">
            {t.craft.subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {crafts.map(({ slug, emoji, title, description, color, textColor }) => (
            <Link
              key={slug}
              href={to(`/shop?category=${slug}`)}
              className={`card border p-10 hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${color} group`}
              aria-label={`${t.craft.browse} ${title}`}
            >
              <span className="text-6xl block mb-5" aria-hidden="true">{emoji}</span>
              <h3 className={`font-serif text-xl font-semibold mb-3 ${textColor} group-hover:underline`}>
                {title}
              </h3>
              <p className="text-brown/70 dark:text-cream/65 text-sm leading-relaxed">{description}</p>
              <span className={`mt-5 inline-flex items-center gap-1 text-sm font-semibold ${textColor}`}>
                {t.craft.browse}
                <svg className="w-4 h-4 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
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
