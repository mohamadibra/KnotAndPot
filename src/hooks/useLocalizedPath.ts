'use client'

import { useLanguage } from '@/contexts/LanguageContext'

const LOCALE_PREFIX = /^\/(en|ar)(?=\/|$)/

export function stripLocalePrefix(pathname: string): string {
  const stripped = pathname.replace(LOCALE_PREFIX, '')
  return stripped || '/'
}

export function useLocalizedPath() {
  const { locale } = useLanguage()

  return (path: string) => {
    if (!path.startsWith('/')) return path
    if (path.startsWith('/api') || path.startsWith('/admin')) return path

    const [pathAndQuery, hash = ''] = path.split('#')
    const [pathname, query = ''] = pathAndQuery.split('?')
    const basePath = stripLocalePrefix(pathname)
    const normalized = basePath === '/' ? '' : basePath
    const localizedPath = `/${locale}${normalized}`

    const withQuery = query ? `${localizedPath}?${query}` : localizedPath
    return hash ? `${withQuery}#${hash}` : withQuery
  }
}
