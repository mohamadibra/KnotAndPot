import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]): string {
  return inputs
    .flat()
    .filter(Boolean)
    .join(' ')
    .trim()
}

export function formatPrice(price: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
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

export function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    macrame: 'Macramé',
    gypsum: 'Gypsum',
    plants: 'Plants',
  }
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
  return plain.slice(0, maxLength).trim() + '…'
}

export function formatDate(date: Date | { seconds: number }): string {
  const d = date instanceof Date ? date : new Date((date as { seconds: number }).seconds * 1000)
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d)
}

export function buildWhatsAppProductMessage(productName: string, whatsAppNumber: string): string {
  const message = `Hi! I'm interested in the "${productName}" from Knot & Pot. Could you please provide more details?`
  return getWhatsAppUrl(whatsAppNumber, message)
}
