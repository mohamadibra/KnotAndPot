'use client'

import { useState } from 'react'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (email) {
      setSubmitted(true)
      setEmail('')
    }
  }

  if (submitted) {
    return <p className="text-sage-light text-sm">Thank you for subscribing!</p>
  }

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        className="flex-1 px-3 py-2 rounded-lg bg-white/10 text-cream placeholder:text-cream/40 text-sm border border-white/20 focus:outline-none focus:border-terracotta"
        required
        aria-label="Email address for newsletter"
      />
      <button
        type="submit"
        className="px-3 py-2 bg-terracotta text-white rounded-lg text-sm hover:bg-terracotta-dark transition-colors"
      >
        Join
      </button>
    </form>
  )
}
