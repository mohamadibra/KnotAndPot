import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '404 — Page Not Found',
}

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20">
      <div className="text-center max-w-md">
        <p className="text-8xl font-serif text-terracotta/30 font-bold" aria-hidden="true">404</p>
        <h1 className="text-3xl font-serif text-brown mt-4 mb-3">Page Not Found</h1>
        <p className="text-brown/60 mb-8">
          The page you&apos;re looking for seems to have wandered off — like a plant in search of sunlight.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-primary">
            Go Home
          </Link>
          <Link href="/shop" className="btn-secondary">
            Browse Shop
          </Link>
        </div>
      </div>
    </div>
  )
}
