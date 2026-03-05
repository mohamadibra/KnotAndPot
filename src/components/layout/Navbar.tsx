'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { useTheme } from '@/contexts/ThemeContext'
import { stripLocalePrefix } from '@/hooks/useLocalizedPath'

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t, locale, setLocale } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const currentPathname = pathname || '/'
  const normalizedPathname = stripLocalePrefix(currentPathname)

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/shop', label: t.nav.shop },
    { href: '/about', label: t.nav.about },
    { href: '/contact', label: t.nav.contact },
  ]

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const isHome = normalizedPathname === '/'
  const localizedHref = (href: string) => {
    if (href.startsWith('/admin') || href.startsWith('/api')) return href
    return `/${locale}${href === '/' ? '' : href}`
  }

  const handleLocaleToggle = () => {
    const nextLocale = locale === 'en' ? 'ar' : 'en'
    setLocale(nextLocale)
    const query = searchParams.toString()
    if (currentPathname.startsWith('/admin') || currentPathname.startsWith('/api')) {
      router.push(`${currentPathname}${query ? `?${query}` : ''}`)
      return
    }
    const basePath = stripLocalePrefix(currentPathname)
    const nextPath = `/${nextLocale}${basePath === '/' ? '' : basePath}`
    router.push(`${nextPath}${query ? `?${query}` : ''}`)
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || !isHome
          ? 'bg-cream/90 dark:bg-dark-bg/90 backdrop-blur-xl shadow-[0_8px_28px_rgba(62,44,35,0.1)] border-b border-cream-dark/70 dark:border-dark-border'
          : 'bg-gradient-to-b from-cream/90 to-transparent dark:from-dark-bg/80 dark:to-transparent'
      }`}
    >
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20 md:h-24"
        aria-label={t.nav.mainNavigation}
      >
        <Link
          href={localizedHref('/')}
          className="flex items-center group rounded-2xl px-2 py-1.5 bg-white/70 dark:bg-dark-card/70 border border-transparent hover:border-terracotta/30 transition-colors"
          aria-label={`${t.common.knotAndPot} ${t.nav.home}`}
        >
          <Image
            src="/logo3.png"
            alt={t.common.knotAndPot}
            width={124}
            height={124}
            className="h-16 md:h-20 w-auto object-contain drop-shadow-[0_6px_10px_rgba(62,44,35,0.16)]"
            priority
          />
        </Link>

        <ul className="hidden md:flex items-center gap-8" role="list">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={localizedHref(href)}
                className={`text-[15px] tracking-wide font-medium transition-colors duration-200 hover:text-terracotta relative after:absolute after:bottom-[-6px] after:left-0 after:h-0.5 after:bg-terracotta after:transition-all after:duration-200 ${
                  normalizedPathname === href
                    ? 'text-terracotta after:w-full'
                    : 'text-brown dark:text-cream after:w-0 hover:after:w-full'
                }`}
                aria-current={normalizedPathname === href ? 'page' : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={handleLocaleToggle}
            className="px-3 py-1.5 text-sm font-medium text-brown dark:text-cream hover:text-terracotta transition-colors rounded-lg"
            aria-label={t.lang.switch}
          >
            {locale === 'en' ? 'AR' : 'EN'}
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-brown dark:text-cream hover:text-terracotta hover:bg-cream-dark dark:hover:bg-dark-surface transition-colors"
            aria-label={theme === 'light' ? t.theme.dark : t.theme.light}
          >
            {theme === 'light' ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          <Link href={localizedHref('/shop')} className="btn-primary text-sm py-2.5 px-6">
            {t.nav.shopNow}
          </Link>
        </div>

        <button
          className="md:hidden p-2 rounded-lg text-brown dark:text-cream hover:bg-cream-dark dark:hover:bg-dark-surface transition-colors"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? t.nav.closeMenu : t.nav.openMenu}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          <span className="sr-only">{isOpen ? t.nav.closeMenu : t.nav.openMenu}</span>
          <div className="w-6 h-5 flex flex-col justify-between">
            <span className={`block h-0.5 bg-current transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block h-0.5 bg-current transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
            <span className={`block h-0.5 bg-current transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </div>
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          isOpen ? 'max-h-[560px] opacity-100' : 'max-h-0 opacity-0'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="bg-cream/95 dark:bg-dark-bg/95 backdrop-blur-sm border-t border-cream-dark dark:border-dark-border px-4 py-4 space-y-3 shadow-lg">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={localizedHref(href)}
              className={`block py-2 text-base font-medium transition-colors ${
                normalizedPathname === href ? 'text-terracotta' : 'text-brown dark:text-cream hover:text-terracotta'
              }`}
              aria-current={normalizedPathname === href ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}

          <div className="flex items-center gap-3 pt-2 border-t border-cream-dark dark:border-dark-border">
            <button
              onClick={handleLocaleToggle}
              className="px-3 py-1.5 text-sm font-medium text-brown dark:text-cream hover:text-terracotta transition-colors rounded-lg"
              aria-label={t.lang.switch}
            >
              {locale === 'en' ? 'AR' : 'EN'}
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-brown dark:text-cream hover:text-terracotta transition-colors"
              aria-label={theme === 'light' ? t.theme.dark : t.theme.light}
            >
              {theme === 'light' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
          </div>

          <Link href={localizedHref('/shop')} className="btn-primary w-full text-center mt-2">
            {t.nav.shopNow}
          </Link>
        </div>
      </div>
    </header>
  )
}
