import type { CmsSiteSettings } from '@liskof-digital/types'
import { buildTenantThemeCss } from '@liskof-digital/design-system'
import { getMediaUrl } from '@liskof-digital/utils'
import type { MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'

/**
 * Applies tenant Site Settings design tokens as CSS variables, loads Google Fonts,
 * and sets the favicon in document head.
 *
 * Tailwind / Nuxt UI colors already resolve through `--color-brand-*` and `--font-*`,
 * so branding changes without per-tenant component forks.
 */
export function useDesignTokens(
  siteSettings: MaybeRefOrGetter<CmsSiteSettings | null | undefined>,
) {
  const config = useRuntimeConfig()
  const payloadUrl = String(config.public.payloadUrl || '')

  const theme = computed(() => buildTenantThemeCss(toValue(siteSettings)?.design))
  const favicon = computed(() => {
    const settings = toValue(siteSettings)
    return getMediaUrl(settings?.favicon, payloadUrl) || null
  })

  useHead(() => ({
    // Inline on <html> so tenant vars win over stylesheet defaults.
    htmlAttrs: theme.value.style
      ? {
          style: theme.value.style,
        }
      : {},
    link: [
      ...(theme.value.fontsHref
        ? [
            {
              key: 'tenant-fonts',
              rel: 'stylesheet' as const,
              href: theme.value.fontsHref,
            },
          ]
        : []),
      ...(favicon.value
        ? [
            {
              key: 'tenant-favicon',
              rel: 'icon' as const,
              href: favicon.value,
            },
          ]
        : []),
    ],
  }))

  return {
    cssVars: computed(() => theme.value.style),
    fontsHref: computed(() => theme.value.fontsHref),
    favicon,
  }
}
