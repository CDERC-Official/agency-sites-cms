import { DEFAULT_CMS_LOCALE, isCmsLocale, type CmsLocale } from '@liskof-digital/types'

/**
 * Ensure every page URL is prefixed with an enabled tenant locale, e.g. `/de/home`.
 * Unprefixed paths (and unknown locale codes) redirect to the preferred locale.
 */
export default defineNuxtRouteMiddleware((to) => {
  // Root is handled by pages/index.vue
  if (to.path === '/') return

  const { tenant } = useTenant()
  const fromTenant = tenant.value?.enabledLocales?.filter(isCmsLocale) ?? []
  const enabled: readonly CmsLocale[] =
    fromTenant.length > 0 ? fromTenant : [DEFAULT_CMS_LOCALE]

  const segments = to.path.split('/').filter(Boolean)
  const first = segments[0]

  if (first && isCmsLocale(first) && enabled.includes(first)) {
    return
  }

  const localeCookie = useCookie<string | null>('cms-locale')
  const defaultLocale =
    (tenant.value?.defaultLocale &&
    isCmsLocale(tenant.value.defaultLocale) &&
    enabled.includes(tenant.value.defaultLocale)
      ? tenant.value.defaultLocale
      : null) ||
    enabled[0] ||
    DEFAULT_CMS_LOCALE

  const preferred =
    localeCookie.value &&
    isCmsLocale(localeCookie.value) &&
    enabled.includes(localeCookie.value)
      ? localeCookie.value
      : defaultLocale

  // If first segment looked like a locale code but isn't enabled, replace it.
  const rest = first && isCmsLocale(first) ? segments.slice(1) : segments
  const suffix = rest.length ? `/${rest.join('/')}` : ''
  const target = `/${preferred}${suffix}`

  if (target === to.path) return

  return navigateTo(
    { path: target, query: to.query, hash: to.hash },
    { redirectCode: 302, replace: true },
  )
})
