import type { Metadata } from 'next'
import { NotFoundClient } from '@/components/layout/NotFoundClient'
import { getRequestLocale } from '@/lib/requestState'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale()
  return {
    title: locale === 'ar' ? '404 - الصفحة غير موجودة' : '404 - Page Not Found',
  }
}

export default function NotFound() {
  return <NotFoundClient />
}
