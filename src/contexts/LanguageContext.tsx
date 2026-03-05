'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { getDictionary, type Locale, type TranslationDict } from '@/i18n'

interface LanguageContextValue {
  locale: Locale
  t: TranslationDict
  setLocale: (l: Locale) => void
  dir: 'ltr' | 'rtl'
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

interface LanguageProviderProps {
  children: ReactNode
  initialLocale: Locale
}

export function LanguageProvider({ children, initialLocale }: LanguageProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const t = getDictionary(locale)
  const dir = locale === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    setLocaleState(initialLocale)
  }, [initialLocale])

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
    document.cookie = `kp-lang=${locale}; path=/; max-age=31536000; SameSite=Lax`
    try {
      localStorage.setItem('kp-lang', locale)
    } catch {
      // Ignore storage errors.
    }
  }, [locale, dir])

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    try {
      localStorage.setItem('kp-lang', l)
    } catch {
      // Ignore storage errors.
    }
  }, [])

  return (
    <LanguageContext.Provider value={{ locale, t, setLocale, dir }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
