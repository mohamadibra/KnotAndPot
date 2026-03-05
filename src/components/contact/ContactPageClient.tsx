'use client'

import { useState, FormEvent } from 'react'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useLanguage } from '@/contexts/LanguageContext'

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

export function ContactPageClient() {
  const { t } = useLanguage()

  const validate = (values: FormState): FormErrors => {
    const errors: FormErrors = {}
    if (!values.name.trim()) errors.name = t.contact.nameRequired
    if (!values.email.trim()) errors.email = t.contact.emailRequired
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = t.contact.emailInvalid
    if (!values.subject.trim()) errors.subject = t.contact.subjectRequired
    if (!values.message.trim()) errors.message = t.contact.messageRequired
    else if (values.message.trim().length < 10) errors.message = t.contact.messageMinLength
    return errors
  }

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
        setServerError(data.error || t.contact.genericError)
      }
    } catch {
      setServerError(t.contact.networkError)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <section className="py-16 px-4 bg-gradient-to-br from-sage/10 to-terracotta/10 dark:from-sage/10 dark:to-terracotta/10 text-center" aria-labelledby="contact-heading">
        <div className="max-w-2xl mx-auto">
          <h1 id="contact-heading" className="text-4xl md:text-5xl font-serif text-brown dark:text-cream mb-4">
            {t.contact.heading}
          </h1>
          <p className="text-lg text-brown/70 dark:text-cream/70">
            {t.contact.subtitle}
          </p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-serif text-2xl text-brown dark:text-cream mb-6">{t.contact.formHeading}</h2>

            {success ? (
              <div className="bg-sage/10 border border-sage/30 rounded-2xl p-8 text-center" role="status">
                <span className="text-4xl block mb-4" aria-hidden="true">✅</span>
                <h3 className="font-serif text-xl text-brown dark:text-cream mb-2">{t.contact.successHeading}</h3>
                <p className="text-brown/70 dark:text-cream/70">
                  {t.contact.successText}
                </p>
                <Button onClick={() => setSuccess(false)} variant="secondary" className="mt-6">
                  {t.contact.sendAnother}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <Input
                  label={t.contact.name}
                  value={form.name}
                  onChange={handleChange('name')}
                  error={errors.name}
                  placeholder={t.contact.namePlaceholder}
                  required
                  autoComplete="name"
                />
                <Input
                  label={t.contact.email}
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={errors.email}
                  placeholder={t.contact.emailPlaceholder}
                  required
                  autoComplete="email"
                />
                <Input
                  label={t.contact.subject}
                  value={form.subject}
                  onChange={handleChange('subject')}
                  error={errors.subject}
                  placeholder={t.contact.subjectPlaceholder}
                  required
                />
                <Textarea
                  label={t.contact.message}
                  value={form.message}
                  onChange={handleChange('message')}
                  error={errors.message}
                  placeholder={t.contact.messagePlaceholder}
                  rows={5}
                  required
                />

                {serverError && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3" role="alert">
                    {serverError}
                  </p>
                )}

                <Button type="submit" loading={loading} className="w-full">
                  {t.contact.send}
                </Button>
              </form>
            )}
          </div>

          <div className="space-y-8">
            <h2 className="font-serif text-2xl text-brown dark:text-cream">{t.contact.otherWays}</h2>

            <a
              href={`https://wa.me/${WHATSAPP.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 p-5 bg-white dark:bg-dark-card rounded-2xl border border-cream-dark dark:border-dark-border hover:border-sage hover:shadow-sm transition-all group"
              aria-label={`${t.contact.whatsappLabel}: ${WHATSAPP}`}
            >
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0 group-hover:bg-green-200 transition-colors">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-brown dark:text-cream">{t.contact.whatsappLabel}</h3>
                <p className="text-brown/65 dark:text-cream/65 text-sm mt-1">{t.contact.whatsappDesc}</p>
                <p className="text-terracotta font-medium text-sm mt-1">{WHATSAPP}</p>
              </div>
            </a>

            <a
              href="mailto:hello@knotandpot.com"
              className="flex items-start gap-4 p-5 bg-white dark:bg-dark-card rounded-2xl border border-cream-dark dark:border-dark-border hover:border-terracotta hover:shadow-sm transition-all group"
              aria-label="hello@knotandpot.com"
            >
              <div className="w-12 h-12 rounded-xl bg-terracotta/10 flex items-center justify-center flex-shrink-0 group-hover:bg-terracotta/20 transition-colors">
                <svg className="w-6 h-6 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-brown dark:text-cream">{t.contact.emailLabel}</h3>
                <p className="text-brown/65 dark:text-cream/65 text-sm mt-1">{t.contact.emailDesc}</p>
                <p className="text-terracotta font-medium text-sm mt-1">hello@knotandpot.com</p>
              </div>
            </a>

            <div className="flex items-start gap-4 p-5 bg-white dark:bg-dark-card rounded-2xl border border-cream-dark dark:border-dark-border hover:border-sage hover:shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-sage/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-sage-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-brown dark:text-cream">{t.contact.locationLabel}</h3>
                <p className="text-brown/65 dark:text-cream/65 text-sm mt-1">{t.contact.locationValue}</p>
                <p className="text-brown/45 dark:text-cream/45 text-xs mt-1">{t.contact.locationNote}</p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-cream-dark dark:border-dark-border h-48 bg-cream-dark dark:bg-dark-surface flex items-center justify-center">
              <p className="text-brown/45 dark:text-cream/50 text-sm text-center px-4">
                {t.contact.mapPlaceholder}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
