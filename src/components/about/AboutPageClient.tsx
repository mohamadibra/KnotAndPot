'use client'

import Link from 'next/link'
import { ScrollAnimator } from '@/components/ui/ScrollAnimator'
import { useLanguage } from '@/contexts/LanguageContext'
import { useLocalizedPath } from '@/hooks/useLocalizedPath'

export function AboutPageClient() {
  const { t } = useLanguage()
  const to = useLocalizedPath()

  return (
    <div>
      <section className="py-24 px-4 bg-gradient-to-br from-terracotta/10 to-sage/10 dark:from-terracotta/10 dark:to-sage/10" aria-labelledby="about-heading">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block px-4 py-1.5 mb-6 text-xs font-medium tracking-widest uppercase bg-terracotta/10 text-terracotta rounded-full border border-terracotta/20">
            {t.about.badge}
          </span>
          <h1 id="about-heading" className="text-4xl md:text-6xl font-serif text-brown dark:text-cream mb-6">
            {t.about.heading}
          </h1>
          <p className="text-lg text-brown/70 dark:text-cream/70 leading-relaxed max-w-2xl mx-auto">
            {t.about.intro}
          </p>
        </div>
      </section>

      <ScrollAnimator>
        <section className="py-20 px-4" aria-labelledby="story-heading">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 id="story-heading" className="section-title mb-5">
                  {t.about.storyHeading}
                </h2>
                <div className="space-y-4 text-brown/75 dark:text-cream/75 leading-relaxed">
                  <p>{t.about.storyP1}</p>
                  <p>{t.about.storyP2}</p>
                  <p>{t.about.storyP3}</p>
                </div>
                <Link href={to('/shop')} className="btn-primary mt-8 inline-block">
                  {t.about.shopCta}
                </Link>
              </div>

              <div className="relative">
                <div className="aspect-[4/5] rounded-3xl bg-gradient-to-br from-terracotta/20 via-cream to-sage/20 dark:from-terracotta/10 dark:via-dark-card dark:to-sage/15 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-8xl block mb-4" aria-hidden="true">🏺</span>
                    <p className="text-brown/45 dark:text-cream/50 text-sm">{t.about.studioPlaceholder}</p>
                  </div>
                </div>
                <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-terracotta/10 rounded-2xl" aria-hidden="true" />
                <div className="absolute -top-4 -left-4 w-20 h-20 bg-sage/20 rounded-2xl" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </ScrollAnimator>

      <ScrollAnimator>
        <section className="py-20 bg-white/50 dark:bg-dark-surface/40 px-4" aria-labelledby="values-heading">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 id="values-heading" className="section-title mb-3">
                {t.about.valuesHeading}
              </h2>
              <p className="section-subtitle max-w-xl mx-auto">
                {t.about.valuesSubtitle}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.about.values.map(({ icon, title, description }) => (
                <div key={title} className="text-center p-6 rounded-2xl bg-cream dark:bg-dark-card border border-cream-dark dark:border-dark-border hover:shadow-sm hover:-translate-y-0.5 transition-all">
                  <span className="text-4xl block mb-4" aria-hidden="true">{icon}</span>
                  <h3 className="font-serif text-lg text-brown dark:text-cream font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-brown/65 dark:text-cream/65 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollAnimator>

      <ScrollAnimator>
        <section className="py-20 px-4" aria-labelledby="process-heading">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 id="process-heading" className="section-title mb-3">
                {t.about.processHeading}
              </h2>
              <p className="section-subtitle max-w-xl mx-auto">
                {t.about.processSubtitle}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {t.about.processSteps.map(({ step, title, description }) => (
                <div key={step} className="relative p-7 rounded-2xl bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border hover:border-terracotta/30 transition-colors">
                  <span className="text-5xl font-serif font-bold text-terracotta/15 block mb-3" aria-hidden="true">
                    {step}
                  </span>
                  <h3 className="font-serif text-lg text-brown dark:text-cream font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-brown/65 dark:text-cream/65 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollAnimator>

      <ScrollAnimator>
        <section className="py-20 px-4 bg-brown text-cream dark:bg-dark-card">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl mb-4">
              {t.about.ctaHeading}
            </h2>
            <p className="text-cream/70 mb-8 text-lg">
              {t.about.ctaText}
            </p>
            <Link href={to('/contact')} className="btn-primary text-lg px-8 py-4 inline-block">
              {t.about.ctaCta}
            </Link>
          </div>
        </section>
      </ScrollAnimator>
    </div>
  )
}
