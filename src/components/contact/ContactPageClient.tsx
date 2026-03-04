'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+961XXXXXXXX'

interface FormState {
  name: string
  email: string
  subject: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  subject?: string
  message?: string
}

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {}
  if (!values.name.trim()) errors.name = 'Name is required'
  if (!values.email.trim()) errors.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Invalid email address'
  if (!values.subject.trim()) errors.subject = 'Subject is required'
  if (!values.message.trim()) errors.message = 'Message is required'
  else if (values.message.trim().length < 10) errors.message = 'Message must be at least 10 characters'
  return errors
}

export function ContactPageClient() {
  const [form, setForm] = useState<FormState>({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const handleChange = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const validationErrors = validate(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setLoading(true)
    setServerError(null)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        setSuccess(true)
        setForm({ name: '', email: '', subject: '', message: '' })
      } else {
        setServerError(data.error || 'Something went wrong. Please try again.')
      }
    } catch {
      setServerError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <section className="py-16 px-4 bg-gradient-to-br from-sage/10 to-terracotta/10 text-center" aria-labelledby="contact-heading">
        <div className="max-w-2xl mx-auto">
          <h1 id="contact-heading" className="text-4xl md:text-5xl font-serif text-brown mb-4">
            Get in Touch
          </h1>
          <p className="text-lg text-brown/60">
            Have a question, a custom request, or just want to say hello? We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div>
            <h2 className="font-serif text-2xl text-brown mb-6">Send a Message</h2>

            {success ? (
              <div className="bg-sage/10 border border-sage/30 rounded-2xl p-8 text-center" role="status">
                <span className="text-4xl block mb-4" aria-hidden="true">✅</span>
                <h3 className="font-serif text-xl text-brown mb-2">Message Sent!</h3>
                <p className="text-brown/60">
                  Thank you for reaching out. We&apos;ll get back to you within 24 hours.
                </p>
                <Button onClick={() => setSuccess(false)} variant="secondary" className="mt-6">
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <Input
                  label="Your Name"
                  value={form.name}
                  onChange={handleChange('name')}
                  error={errors.name}
                  placeholder="e.g. Sara Khalil"
                  required
                  autoComplete="name"
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={errors.email}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
                <Input
                  label="Subject"
                  value={form.subject}
                  onChange={handleChange('subject')}
                  error={errors.subject}
                  placeholder="e.g. Custom macramé order"
                  required
                />
                <Textarea
                  label="Message"
                  value={form.message}
                  onChange={handleChange('message')}
                  error={errors.message}
                  placeholder="Tell us about your request or question..."
                  rows={5}
                  required
                />

                {serverError && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3" role="alert">
                    {serverError}
                  </p>
                )}

                <Button type="submit" loading={loading} className="w-full">
                  Send Message
                </Button>
              </form>
            )}
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <h2 className="font-serif text-2xl text-brown">Other Ways to Reach Us</h2>

            {/* WhatsApp */}
            <a
              href={`https://wa.me/${WHATSAPP.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-cream-dark hover:border-sage hover:shadow-sm transition-all group"
              aria-label={`Chat on WhatsApp: ${WHATSAPP}`}
            >
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0 group-hover:bg-green-200 transition-colors">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-brown">WhatsApp</h3>
                <p className="text-brown/60 text-sm mt-1">Chat with us directly</p>
                <p className="text-terracotta font-medium text-sm mt-1">{WHATSAPP}</p>
              </div>
            </a>

            {/* Email */}
            <a
              href="mailto:hello@knotandpot.com"
              className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-cream-dark hover:border-terracotta hover:shadow-sm transition-all group"
              aria-label="Email us at hello@knotandpot.com"
            >
              <div className="w-12 h-12 rounded-xl bg-terracotta/10 flex items-center justify-center flex-shrink-0 group-hover:bg-terracotta/20 transition-colors">
                <svg className="w-6 h-6 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-brown">Email</h3>
                <p className="text-brown/60 text-sm mt-1">We respond within 24 hours</p>
                <p className="text-terracotta font-medium text-sm mt-1">hello@knotandpot.com</p>
              </div>
            </a>

            {/* Location */}
            <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-cream-dark hover:border-sage hover:shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-sage/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-sage-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-brown">Location</h3>
                <p className="text-brown/60 text-sm mt-1">Beirut, Lebanon</p>
                <p className="text-brown/40 text-xs mt-1">By appointment for studio visits</p>
              </div>
            </div>

            {/* Map embed placeholder */}
            <div className="rounded-2xl overflow-hidden border border-cream-dark h-48 bg-cream-dark flex items-center justify-center">
              <p className="text-brown/40 text-sm text-center px-4">
                Replace with Google Maps embed — add your coordinates in the contact page
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
