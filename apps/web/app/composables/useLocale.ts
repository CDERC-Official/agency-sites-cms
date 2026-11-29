import {
  CMS_LOCALE_LABELS,
  DEFAULT_CMS_LOCALE,
  isCmsLocale,
  type CmsLocale,
} from '@liskof-digital/types'
import { stripLocalePrefix } from '~/utils/localePath'

function firstPathSegment(path: string): string | null {
  return path.split('/').filter(Boolean)[0] ?? null
}

export function useLocale() {
  const route = useRoute()
  const { tenant } = useTenant()

  const enabledLocales = computed<readonly CmsLocale[]>(() => {
    const fromTenant = tenant.value?.enabledLocales?.filter(isCmsLocale) ?? []
    return fromTenant.length > 0 ? fromTenant : [DEFAULT_CMS_LOCALE]
  })

  const defaultLocale = computed<CmsLocale>(() => {
    const fromTenant = tenant.value?.defaultLocale
    if (isCmsLocale(fromTenant) && enabledLocales.value.includes(fromTenant)) {
      return fromTenant
    }
    return enabledLocales.value[0] ?? DEFAULT_CMS_LOCALE
  })

  const localeCookie = useCookie<CmsLocale>('cms-locale', {
    default: () => defaultLocale.value,
    sameSite: 'lax',
  })

  const localeFromRoute = computed<CmsLocale | null>(() => {
    const param = route.params.locale
    const code = Array.isArray(param) ? param[0] : param
    if (typeof code === 'string' && isCmsLocale(code) && enabledLocales.value.includes(code)) {
      return code
    }

    // During redirects / non-[locale] routes, infer from the path.
    const segment = firstPathSegment(route.path)
    if (segment && isCmsLocale(segment) && enabledLocales.value.includes(segment)) {
      return segment
    }

    return null
  })

  const locale = computed<CmsLocale>({
    get() {
      if (localeFromRoute.value) return localeFromRoute.value
      const current = localeCookie.value
      if (isCmsLocale(current) && enabledLocales.value.includes(current)) {
        return current
      }
      return defaultLocale.value
    },
    set(next) {
      if (!isCmsLocale(next) || !enabledLocales.value.includes(next)) return
      localeCookie.value = next
    },
  })

  // Keep the cookie aligned with the URL locale.
  watch(
    localeFromRoute,
    (fromRoute) => {
      if (fromRoute && localeCookie.value !== fromRoute) {
        localeCookie.value = fromRoute
      }
    },
    { immediate: true },
  )

  const fallbackLocale = defaultLocale

  const showLanguageSwitcher = computed(() => enabledLocales.value.length >= 2)

  function localePath(path: string = '/', forLocale: CmsLocale = locale.value): string {
    const stripped = stripLocalePrefix(path)
    if (stripped === '/') return `/${forLocale}`
    return `/${forLocale}${stripped}`
  }

  function switchLocalePath(next: CmsLocale): string {
    return localePath(route.path || '/', next)
  }

  function setLocale(next: CmsLocale) {
    if (!isCmsLocale(next) || !enabledLocales.value.includes(next) || next === locale.value) {
      return
    }
    localeCookie.value = next
    const path = switchLocalePath(next)
    const query = route.query
    const hash = route.hash
    return navigateTo({ path, query, hash })
  }

  return {
    locale,
    locales: enabledLocales,
    defaultLocale,
    fallbackLocale,
    showLanguageSwitcher,
    localeLabels: CMS_LOCALE_LABELS,
    localePath,
    switchLocalePath,
    setLocale,
  }
}
