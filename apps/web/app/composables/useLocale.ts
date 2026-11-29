import {
  CMS_LOCALE_LABELS,
  DEFAULT_CMS_LOCALE,
  isCmsLocale,
  type CmsLocale,
} from '@liskof-digital/types'

export function useLocale() {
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

  const locale = computed<CmsLocale>({
    get() {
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

  const showLanguageSwitcher = computed(
    () =>
      Boolean(tenant.value?.showLanguageSwitcher) && enabledLocales.value.length > 1,
  )

  function setLocale(next: CmsLocale) {
    if (!isCmsLocale(next) || !enabledLocales.value.includes(next) || next === locale.value) {
      return
    }
    locale.value = next
    reloadNuxtApp({ persistState: false })
  }

  return {
    locale,
    locales: enabledLocales,
    defaultLocale,
    showLanguageSwitcher,
    localeLabels: CMS_LOCALE_LABELS,
    setLocale,
  }
}
