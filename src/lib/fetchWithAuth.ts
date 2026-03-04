'use client'

import { auth } from '@/lib/firebase'

/**
 * Wrapper around fetch() that automatically includes the current user's
 * Firebase ID token as a Bearer Authorization header.
 */
export async function fetchWithAuth(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const user = auth.currentUser
  const token = user ? await user.getIdToken() : null

  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers as Record<string, string>),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
}
