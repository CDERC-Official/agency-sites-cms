import { CMS_LOCALES, type CmsLocale } from '@liskof-digital/types'

/** Strip a leading platform locale segment from a path, if present. */
export function stripLocalePrefix(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  const segments = normalized.split('/').filter(Boolean)
  const first = segments[0]
  if (first && (CMS_LOCALES as readonly string[]).includes(first)) {
    const rest = segments.slice(1)
    return rest.length ? `/${rest.join('/')}` : '/'
  }
  return normalized === '' ? '/' : normalized
}

/** Prefix a site path with a locale segment: `/home` → `/de/home`. */
export function withLocalePrefix(path: string, locale: CmsLocale): string {
  const stripped = stripLocalePrefix(path)
  if (stripped === '/') return `/${locale}`
  return `/${locale}${stripped}`
}
