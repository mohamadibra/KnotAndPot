import { type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]): string {
  return inputs
    .flat()
    .filter(Boolean)
    .join(' ')
    .trim()
}

export function formatPrice(price: number, currency = 'USD', locale: 'en' | 'ar' = 'en'): string {
  const formatLocale = locale === 'ar' ? 'ar-LB' : 'en-US'
  return new Intl.NumberFormat(formatLocale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function categoryLabel(category: string, locale: 'en' | 'ar' = 'en'): string {
  const enLabels: Record<string, string> = {
    macrame: 'Macrame',
    gypsum: 'Gypsum',
    plants: 'Plants',
  }

  const arLabels: Record<string, string> = {
    macrame: 'مكرامية',
    gypsum: 'جبس',
    plants: 'نباتات',
  }

  const labels = locale === 'ar' ? arLabels : enLabels
  return labels[category] ?? category
}

export function getWhatsAppUrl(phone: string, message: string): string {
  const encoded = encodeURIComponent(message)
  const cleanPhone = phone.replace(/\D/g, '')
  return `https://wa.me/${cleanPhone}?text=${encoded}`
}

export function truncateText(text: string, maxLength: number): string {
  const plain = text.replace(/<[^>]+>/g, '')
  if (plain.length <= maxLength) return plain
  return plain.slice(0, maxLength).trim() + '...'
}

export function formatDate(date: Date | { seconds: number }, locale: 'en' | 'ar' = 'en'): string {
  const d = date instanceof Date ? date : new Date((date as { seconds: number }).seconds * 1000)
  const formatLocale = locale === 'ar' ? 'ar-LB' : 'en-US'
  return new Intl.DateTimeFormat(formatLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d)
}

export function buildWhatsAppProductMessage(productName: string, whatsAppNumber: string, locale: 'en' | 'ar' = 'en'): string {
  const message =
    locale === 'ar'
      ? `مرحبا! انا مهتم بالمنتج "${productName}" من Knot & Pot. هل يمكن مشاركة المزيد من التفاصيل؟`
      : `Hi! I am interested in "${productName}" from Knot & Pot. Could you share more details?`
  return getWhatsAppUrl(whatsAppNumber, message)
}
