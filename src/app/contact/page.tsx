import type { Metadata } from 'next'
import { ContactPageClient } from '@/components/contact/ContactPageClient'

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with Knot & Pot — send a message, chat via WhatsApp, or visit our studio in Beirut.',
}

export default function ContactPage() {
  return <ContactPageClient />
}
