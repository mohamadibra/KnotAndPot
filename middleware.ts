import { NextRequest, NextResponse } from 'next/server'

const SUPPORTED_LOCALES = ['en', 'ar'] as const
type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]
const DEFAULT_LOCALE: SupportedLocale = 'en'
const PUBLIC_FILE = /\.[^/]+$/

function isSupportedLocale(value: string | null | undefined): value is SupportedLocale {
  return value === 'en' || value === 'ar'
}

function detectLocale(request: NextRequest): SupportedLocale {
  const cookieLocale = request.cookies.get('kp-lang')?.value
  if (isSupportedLocale(cookieLocale)) {
    return cookieLocale
  }

  const acceptLanguage = request.headers.get('accept-language') || ''
  const primary = acceptLanguage
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .find(Boolean)

  if (primary?.startsWith('ar')) {
    return 'ar'
  }

  return DEFAULT_LOCALE
}

function withLocaleCookie(response: NextResponse, locale: SupportedLocale): NextResponse {
  response.cookies.set('kp-lang', locale, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })
  return response
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/admin') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next()
  }

  const segments = pathname.split('/')
  const pathLocale = segments[1]

  if (isSupportedLocale(pathLocale)) {
    const strippedPath = pathname.replace(/^\/(en|ar)(?=\/|$)/, '') || '/'
    const rewriteUrl = request.nextUrl.clone()
    rewriteUrl.pathname = strippedPath

    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-kp-locale', pathLocale)

    const response = NextResponse.rewrite(rewriteUrl, {
      request: {
        headers: requestHeaders,
      },
    })

    return withLocaleCookie(response, pathLocale)
  }

  const locale = detectLocale(request)
  const redirectUrl = request.nextUrl.clone()
  redirectUrl.pathname = `/${locale}${pathname === '/' ? '' : pathname}`

  return withLocaleCookie(NextResponse.redirect(redirectUrl), locale)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
