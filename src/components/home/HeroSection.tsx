'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/contexts/LanguageContext'
import { useLocalizedPath } from '@/hooks/useLocalizedPath'

export function HeroSection() {
  const { t, locale } = useLanguage()
  const to = useLocalizedPath()

  return (
    <section
      className="relative min-h-[calc(100svh-5rem)] md:min-h-[calc(100svh-6rem)] flex items-center justify-center overflow-hidden"
      aria-label="Hero"
    >
      <div
        className="absolute inset-0 bg-gradient-to-br from-[#C47A5A]/20 via-[#FAF3E0]/85 to-[#A3B18A]/25 dark:from-[#C47A5A]/12 dark:via-dark-bg dark:to-[#A3B18A]/15"
        aria-hidden="true"
      />

      <div
        className="absolute top-[12%] right-[8%] w-72 h-72 bg-terracotta/12 rounded-full blur-3xl rtl:right-auto rtl:left-[8%]"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-[8%] left-[6%] w-80 h-80 bg-sage/15 rounded-full blur-3xl rtl:left-auto rtl:right-[6%]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-cream/70 to-transparent dark:from-dark-bg/70"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center animate-fade-in-up py-14 md:py-16">
        <div className="flex justify-center mb-7 md:mb-8">
          <Image
            src="/logo3.png"
            alt={`${t.common.knotAndPot} logo`}
            width={340}
            height={420}
            className="h-[220px] sm:h-[250px] md:h-[300px] w-auto object-contain drop-shadow-[0_18px_30px_rgba(62,44,35,0.22)]"
            priority
          />
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-brown/85 dark:text-cream/90 italic leading-snug mb-6">
          {t.hero.tagline1}
          <br />
          {t.hero.tagline2}
        </h1>

        <p className="text-lg sm:text-xl md:text-2xl text-brown/70 dark:text-cream/70 font-sans max-w-3xl mx-auto leading-relaxed mb-10 text-balance">
          {t.hero.subtitle}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href={to('/shop')} className="btn-primary text-base px-8 py-4 shadow-lg hover:shadow-terracotta/25 hover:shadow-xl transition-shadow">
            {t.hero.exploreCta}
          </Link>
          <Link href={to('/about')} className="btn-secondary text-base px-8 py-4">
            {t.hero.storyCta}
          </Link>
        </div>

        <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-7 text-center">
          {[
            { emoji: '🪢', label: t.hero.macrame },
            { emoji: '🏺', label: t.hero.gypsum },
            { emoji: '🌿', label: t.hero.plants },
          ].map(({ emoji, label }) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <span className="text-3xl" aria-hidden="true">{emoji}</span>
              <span className={`text-sm font-medium text-brown/60 dark:text-cream/60 tracking-wide ${locale === 'ar' ? '' : 'uppercase'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce"
        aria-hidden="true"
      >
        <span className={`text-xs text-brown/45 dark:text-cream/40 tracking-widest ${locale === 'ar' ? '' : 'uppercase'}`}>
          {t.hero.scroll}
        </span>
        <svg className="w-4 h-4 text-brown/45 dark:text-cream/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </section>
  )
}
