import type { CmsSiteSettings } from '@liskof-digital/types'
import { getMediaUrl } from '@liskof-digital/utils'
import type { MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'

const HEX_COLOR = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/
const DEFAULT_HEADING_FONT = 'Syne'
const DEFAULT_BODY_FONT = 'Source Sans 3'

function isHexColor(value: string | null | undefined): value is string {
  return Boolean(value && HEX_COLOR.test(value))
}

function quoteFontFamily(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return trimmed
  return /\s/.test(trimmed) ? `'${trimmed.replace(/'/g, "\\'")}'` : trimmed
}

function fontStack(name: string | null | undefined, fallback: string): string {
  const primary = quoteFontFamily(name || '')
  if (!primary) return fallback
  return `${primary}, ${fallback}`
}

function googleFontsHref(fonts: Array<string | null | undefined>): string | null {
  const unique = [
    ...new Set(
      fonts
        .map((font) => font?.trim())
        .filter((font): font is string => Boolean(font)),
    ),
  ]

  if (!unique.length) return null

  const families = unique.map((name) => {
    const encoded = encodeURIComponent(name).replace(/%20/g, '+')
    return `family=${encoded}:ital,wght@0,400;0,500;0,600;0,700;1,400`
  })

  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`
}

/**
 * Applies tenant Site Settings design tokens as CSS variables, loads Google Fonts,
 * and sets the favicon in document head.
 */
export function useDesignTokens(
  siteSettings: MaybeRefOrGetter<CmsSiteSettings | null | undefined>,
) {
  const config = useRuntimeConfig()
  const payloadUrl = String(config.public.payloadUrl || '')

  const design = computed(() => toValue(siteSettings)?.design || null)
  const favicon = computed(() => {
    const settings = toValue(siteSettings)
    return getMediaUrl(settings?.favicon, payloadUrl) || null
  })

  const cssVars = computed(() => {
    const tokens = design.value
    if (!tokens) return null

    const rules: string[] = []

    if (isHexColor(tokens.brandColor)) {
      rules.push(`--color-brand-ink: ${tokens.brandColor}`)
      rules.push(`--brand-ink: ${tokens.brandColor}`)
    }

    if (isHexColor(tokens.accentColor)) {
      rules.push(`--color-brand-accent: ${tokens.accentColor}`)
      rules.push(`--brand-accent: ${tokens.accentColor}`)
    }

    if (isHexColor(tokens.secondaryColor)) {
      rules.push(`--color-brand-secondary: ${tokens.secondaryColor}`)
      rules.push(`--brand-secondary: ${tokens.secondaryColor}`)
    }

    if (tokens.headingFont?.trim()) {
      rules.push(
        `--font-display: ${fontStack(tokens.headingFont, `${quoteFontFamily(DEFAULT_BODY_FONT)}, ui-sans-serif, system-ui, sans-serif`)}`,
      )
    }

    if (tokens.bodyFont?.trim()) {
      rules.push(
        `--font-sans: ${fontStack(tokens.bodyFont, 'ui-sans-serif, system-ui, sans-serif')}`,
      )
    }

    return rules.length ? `:root { ${rules.join('; ')}; }` : null
  })

  const fontsHref = computed(() => {
    const tokens = design.value
    if (!tokens) return null

    const heading = tokens.headingFont?.trim() || DEFAULT_HEADING_FONT
    const body = tokens.bodyFont?.trim() || DEFAULT_BODY_FONT

    // Always load the active pair so tenant fonts replace the Nuxt defaults.
    return googleFontsHref([heading, body])
  })

  useHead(() => ({
    link: [
      ...(fontsHref.value
        ? [
            {
              key: 'tenant-fonts',
              rel: 'stylesheet' as const,
              href: fontsHref.value,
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
    style: cssVars.value
      ? [
          {
            key: 'tenant-design-tokens',
            children: cssVars.value,
          },
        ]
      : [],
  }))

  return { cssVars, fontsHref, favicon }
}
