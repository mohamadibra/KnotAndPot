'use client'

import { LanguageProvider } from '@/contexts/LanguageContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import type { ReactNode } from 'react'
import type { Locale } from '@/i18n'
import type { ThemeMode } from '@/lib/requestState'

interface ProvidersProps {
  children: ReactNode
  initialLocale: Locale
  initialTheme: ThemeMode
}

export function Providers({ children, initialLocale, initialTheme }: ProvidersProps) {
  return (
    <LanguageProvider initialLocale={initialLocale}>
      <ThemeProvider initialTheme={initialTheme}>
        {children}
      </ThemeProvider>
    </LanguageProvider>
  )
}
