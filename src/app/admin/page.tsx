'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Skeleton } from '@/components/ui/LoadingSkeleton'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { useLanguage } from '@/contexts/LanguageContext'

interface AdminStats {
  totalProducts: number
  publishedProducts: number
  totalMessages: number
  unreadMessages: number
}

interface StatCardProps {
  label: string
  value: number
  icon: React.ReactNode
  accent?: boolean
  loading: boolean
  numberLocale: string
}

function StatCard({ label, value, icon, accent = false, loading, numberLocale }: StatCardProps) {
  return (
    <div className={`bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm flex items-start gap-4 border border-cream-dark dark:border-dark-border ${accent ? 'ring-2 ring-terracotta/30' : ''}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accent ? 'bg-terracotta text-white' : 'bg-cream dark:bg-dark-surface text-terracotta'}`}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-brown/60 dark:text-cream/60 font-medium">{label}</p>
        {loading ? (
          <Skeleton className="h-8 w-16 mt-1" />
        ) : (
          <p className="text-3xl font-serif text-brown dark:text-cream mt-0.5">{value.toLocaleString(numberLocale)}</p>
        )}
      </div>
    </div>
  )
}

interface QuickLinkProps {
  href: string
  label: string
  description: string
  icon: React.ReactNode
}

function QuickLink({ href, label, description, icon }: QuickLinkProps) {
  return (
    <Link
      href={href}
      className="group bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-cream-dark dark:border-dark-border flex items-center gap-4 hover:shadow-md hover:ring-2 hover:ring-terracotta/30 transition-all duration-200"
    >
      <div className="w-12 h-12 rounded-xl bg-sage/20 text-sage flex items-center justify-center shrink-0 group-hover:bg-sage group-hover:text-white transition-colors duration-200">
        {icon}
      </div>
      <div>
        <p className="font-medium text-brown dark:text-cream group-hover:text-terracotta transition-colors duration-200">{label}</p>
        <p className="text-sm text-brown/50 dark:text-cream/50 mt-0.5">{description}</p>
      </div>
      <svg className="w-5 h-5 text-brown/30 dark:text-cream/30 ml-auto group-hover:text-terracotta transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { t, locale } = useLanguage()
  const numberLocale = locale === 'ar' ? 'ar-LB' : 'en-US'

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetchWithAuth('/api/admin/stats')
        if (!res.ok) throw new Error('Failed to load stats')
        const data: AdminStats = await res.json()
        setStats(data)
      } catch {
        setError(t.admin.statsError)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [t.admin.statsError])

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-serif text-brown dark:text-cream">{t.admin.dashboard}</h1>
        <p className="text-brown/60 dark:text-cream/60 mt-1 text-sm">{t.admin.welcomeBack}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section aria-label={t.admin.overview}>
        <h2 className="text-xs font-medium uppercase tracking-widest text-brown/40 dark:text-cream/40 mb-4">{t.admin.overview}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label={t.admin.totalProducts}
            value={stats?.totalProducts ?? 0}
            loading={loading}
            numberLocale={numberLocale}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            }
          />
          <StatCard
            label={t.admin.published}
            value={stats?.publishedProducts ?? 0}
            loading={loading}
            accent
            numberLocale={numberLocale}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            label={t.admin.totalMessages}
            value={stats?.totalMessages ?? 0}
            loading={loading}
            numberLocale={numberLocale}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
          />
          <StatCard
            label={t.admin.unreadMessages}
            value={stats?.unreadMessages ?? 0}
            loading={loading}
            accent={!!stats && stats.unreadMessages > 0}
            numberLocale={numberLocale}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            }
          />
        </div>
      </section>

      <section aria-label={t.admin.quickActions}>
        <h2 className="text-xs font-medium uppercase tracking-widest text-brown/40 dark:text-cream/40 mb-4">{t.admin.quickActions}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <QuickLink
            href="/admin/products/new"
            label={t.admin.addNewProduct}
            description={t.admin.addNewProductDesc}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 4v16m8-8H4" />
              </svg>
            }
          />
          <QuickLink
            href="/admin/products"
            label={t.admin.manageProducts}
            description={t.admin.manageProductsDesc}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            }
          />
          <QuickLink
            href="/admin/messages"
            label={t.admin.viewMessages}
            description={t.admin.viewMessagesDesc}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
          />
          <QuickLink
            href={`/${locale}`}
            label={t.admin.viewStore}
            description={t.admin.viewStoreDesc}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            }
          />
        </div>
      </section>
    </div>
  )
}
