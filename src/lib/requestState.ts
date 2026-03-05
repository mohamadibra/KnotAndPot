import { cookies, headers } from 'next/headers'
import type { Locale } from '@/i18n'

export type ThemeMode = 'light' | 'dark'

function isLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'ar'
}

function isTheme(value: string | null | undefined): value is ThemeMode {
  return value === 'light' || value === 'dark'
}

export async function getRequestLocale(): Promise<Locale> {
  const requestHeaders = await headers()
  const headerLocale = requestHeaders.get('x-kp-locale')
  if (isLocale(headerLocale)) {
    return headerLocale
  }

  const cookieStore = await cookies()
  const cookieLocale = cookieStore.get('kp-lang')?.value
  if (isLocale(cookieLocale)) {
    return cookieLocale
  }

  return 'en'
}

export async function getRequestTheme(): Promise<ThemeMode> {
  const cookieStore = await cookies()
  const cookieTheme = cookieStore.get('kp-theme')?.value
  if (isTheme(cookieTheme)) {
    return cookieTheme
  }
  return 'light'
}
