import type { Metadata } from 'next'
import { ContactPageClient } from '@/components/contact/ContactPageClient'
import { getRequestLocale } from '@/lib/requestState'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale()
  if (locale === 'ar') {
    return {
      title: 'تواصل معنا',
      description:
        'تواصل مع Knot & Pot عبر النموذج أو واتساب، وتعرف على تفاصيل زيارتنا في بيروت.',
    }
  }
  return {
    title: 'Contact Us',
    description:
      'Get in touch with Knot and Pot. Send a message, chat via WhatsApp, or visit our studio in Beirut.',
  }
}

export default function ContactPage() {
  return <ContactPageClient />
}
