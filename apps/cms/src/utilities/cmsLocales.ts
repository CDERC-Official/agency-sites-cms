export const CMS_LOCALE_OPTIONS = [
  { label: 'Français', value: 'fr' },
  { label: 'Deutsch', value: 'de' },
  { label: 'English', value: 'en' },
] as const

export type CmsLocale = (typeof CMS_LOCALE_OPTIONS)[number]['value']

export const CMS_LOCALES = CMS_LOCALE_OPTIONS.map((locale) => locale.value)

export const DEFAULT_CMS_LOCALE: CmsLocale = 'fr'

export function isCmsLocale(value: unknown): value is CmsLocale {
  return (CMS_LOCALES as readonly string[]).includes(value as string)
}
