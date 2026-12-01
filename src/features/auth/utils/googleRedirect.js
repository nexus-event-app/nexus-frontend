import { safeRedirect } from '@/shared/utils/url'

export const GOOGLE_REDIRECT_STORAGE_KEY = 'primercommit.googleRedirect'

export function rememberGoogleRedirect(path) {
  try {
    sessionStorage.setItem(GOOGLE_REDIRECT_STORAGE_KEY, path)
  } catch {}
}

export function takeGoogleRedirect(fallback) {
  let stored = null
  try {
    stored = sessionStorage.getItem(GOOGLE_REDIRECT_STORAGE_KEY)
    sessionStorage.removeItem(GOOGLE_REDIRECT_STORAGE_KEY)
  } catch {
    stored = null
  }
  return safeRedirect(stored, fallback)
}
