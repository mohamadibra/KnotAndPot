'use client'

import { useEffect, useState, useCallback } from 'react'
import { formatDate } from '@/lib/utils'
import { Skeleton } from '@/components/ui/LoadingSkeleton'
import type { ContactMessage } from '@/types'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { useLanguage } from '@/contexts/LanguageContext'
import type { TranslationDict } from '@/i18n'

function MessageSkeleton() {
  return (
    <div className="bg-white dark:bg-dark-card rounded-2xl p-5 shadow-sm space-y-3 animate-pulse border border-cream-dark dark:border-dark-border">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-4 w-24 shrink-0" />
      </div>
      <Skeleton className="h-4 w-48" />
    </div>
  )
}

interface MessageItemProps {
  message: ContactMessage
  onMarkRead: (id: string) => void
  t: TranslationDict
  locale: 'en' | 'ar'
}

function MessageItem({ message, onMarkRead, t, locale }: MessageItemProps) {
  const [expanded, setExpanded] = useState(false)
  const [marking, setMarking] = useState(false)

  async function handleToggle() {
    if (!expanded && !message.isRead) {
      setMarking(true)
      try {
        const res = await fetchWithAuth(`/api/contact/${message.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isRead: true }),
        })
        if (res.ok) {
          onMarkRead(message.id)
        }
      } catch {
        // Non-critical: still expand the message.
      } finally {
        setMarking(false)
      }
    }
    setExpanded((prev) => !prev)
  }

  const createdDate =
    message.createdAt instanceof Date
      ? message.createdAt
      : new Date((message.createdAt as { seconds: number }).seconds * 1000)

  return (
    <article
      className={`bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-cream-dark dark:border-dark-border overflow-hidden transition-shadow duration-200 ${expanded ? 'shadow-md' : ''}`}
      aria-label={message.name}
    >
      <button
        onClick={handleToggle}
        disabled={marking}
        className="w-full text-left px-5 py-4 flex items-start gap-4 hover:bg-cream/50 dark:hover:bg-dark-surface/60 transition-colors duration-150 group"
        aria-expanded={expanded}
      >
        <div className="mt-1.5 shrink-0">
          {message.isRead ? (
            <span className="block w-2 h-2 rounded-full bg-transparent border-2 border-brown/20 dark:border-cream/20" aria-label={t.admin.readTab} />
          ) : (
            <span className="block w-2 h-2 rounded-full bg-terracotta" aria-label={t.admin.unreadTab} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-sm text-brown dark:text-cream ${!message.isRead ? 'font-bold' : 'font-semibold'}`}>
                  {message.name}
                </span>
                {!message.isRead && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-terracotta/10 text-terracotta">
                    {t.admin.new}
                  </span>
                )}
              </div>
              <a
                href={`mailto:${message.email}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-brown/50 dark:text-cream/50 hover:text-terracotta transition-colors truncate block mt-0.5"
              >
                {message.email}
              </a>
            </div>
            <time
              dateTime={createdDate.toISOString()}
              className="text-xs text-brown/40 dark:text-cream/40 shrink-0 mt-0.5"
            >
              {formatDate(createdDate, locale)}
            </time>
          </div>

          <p className={`text-sm mt-1.5 ${!message.isRead ? 'text-brown dark:text-cream font-medium' : 'text-brown/70 dark:text-cream/70'}`}>
            {message.subject}
          </p>
        </div>

        <svg
          className={`w-4 h-4 text-brown/30 dark:text-cream/30 shrink-0 mt-1 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-1">
          <div className="pl-6 border-l-2 border-cream-dark dark:border-dark-border">
            <p className="text-sm text-brown/85 dark:text-cream/85 whitespace-pre-wrap leading-relaxed">
              {message.message}
            </p>
            <div className="flex items-center gap-4 mt-4">
              <a
                href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:text-terracotta-dark transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                {t.admin.replyEmail}
              </a>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

type FilterTab = 'all' | 'unread' | 'read'

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterTab>('all')
  const { t, locale } = useLanguage()

  const fetchMessages = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchWithAuth('/api/contact')
      if (!res.ok) throw new Error('Failed to load messages')
      const data = await res.json()
      setMessages(Array.isArray(data) ? data : (data.data ?? []))
    } catch {
      setError(t.admin.couldNotLoadMessages)
    } finally {
      setLoading(false)
    }
  }, [t.admin.couldNotLoadMessages])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  function handleMarkRead(id: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
    )
  }

  const filtered = messages.filter((m) => {
    if (filter === 'unread') return !m.isRead
    if (filter === 'read') return m.isRead
    return true
  })

  const unreadCount = messages.filter((m) => !m.isRead).length
  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: `${t.admin.allTab} (${messages.length})` },
    { key: 'unread', label: `${t.admin.unreadTab} (${unreadCount})` },
    { key: 'read', label: `${t.admin.readTab} (${messages.length - unreadCount})` },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-serif text-brown dark:text-cream">{t.admin.messagesHeading}</h1>
          <p className="text-brown/60 dark:text-cream/60 text-sm mt-1">
            {loading
              ? t.admin.loading
              : unreadCount > 0
                ? t.admin.unreadCount.replace('{count}', String(unreadCount))
                : t.admin.allRead}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-4">
          <span>{error}</span>
          <button onClick={fetchMessages} className="text-red-600 font-medium hover:underline text-xs">
            {t.admin.retry}
          </button>
        </div>
      )}

      {!loading && (
        <div className="flex gap-1 bg-white dark:bg-dark-card rounded-xl p-1 shadow-sm border border-cream-dark dark:border-dark-border w-fit" role="tablist" aria-label={t.admin.messagesHeading}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                filter === tab.key
                  ? 'bg-terracotta text-white shadow-sm'
                  : 'text-brown/60 dark:text-cream/60 hover:text-brown dark:hover:text-cream hover:bg-cream dark:hover:bg-dark-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-3" role="tabpanel">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <MessageSkeleton key={i} />)
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-cream-dark dark:border-dark-border px-6 py-16 text-center">
            <svg className="w-12 h-12 text-brown/15 dark:text-cream/20 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p className="text-brown/45 dark:text-cream/50 text-sm">
              {filter === 'all'
                ? t.admin.noMessages
                : filter === 'unread'
                  ? t.admin.noUnread
                  : t.admin.noRead}
            </p>
          </div>
        ) : (
          filtered.map((message) => (
            <MessageItem key={message.id} message={message} onMarkRead={handleMarkRead} t={t} locale={locale} />
          ))
        )}
      </div>
    </div>
  )
}
