import {
  DEFAULT_BODY_FONT,
  DEFAULT_HEADING_FONT,
  resolveCuratedFont,
  type CuratedFontValue,
} from './fonts'

const HEX_COLOR = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/

export type TenantDesignTokens = {
  brandColor?: string | null
  accentColor?: string | null
  secondaryColor?: string | null
  headingFont?: string | null
  bodyFont?: string | null
}

export type TenantThemeCss = {
  /** Inline style declarations for `:root` / `html` (without wrapping braces). */
  style: string | null
  /** Google Fonts stylesheet URL for the active font pair. */
  fontsHref: string | null
  headingFont: CuratedFontValue
  bodyFont: CuratedFontValue
}

export function isHexColor(value: string | null | undefined): value is string {
  return Boolean(value && HEX_COLOR.test(value))
}

function quoteFontFamily(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return trimmed
  return /\s/.test(trimmed) ? `'${trimmed.replace(/'/g, "\\'")}'` : trimmed
}

function fontStack(name: string, fallback: string): string {
  return `${quoteFontFamily(name)}, ${fallback}`
}

export function googleFontsHref(fonts: Array<string | null | undefined>): string | null {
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
 * Map Site Settings design tokens to CSS custom properties and a Google Fonts URL.
 * Tailwind / Nuxt UI utilities already reference these vars (`--color-brand-*`, `--font-*`).
 */
export function buildTenantThemeCss(tokens: TenantDesignTokens | null | undefined): TenantThemeCss {
  const headingFont = resolveCuratedFont(tokens?.headingFont, DEFAULT_HEADING_FONT)
  const bodyFont = resolveCuratedFont(tokens?.bodyFont, DEFAULT_BODY_FONT)

  if (!tokens) {
    return {
      style: null,
      fontsHref: googleFontsHref([headingFont, bodyFont]),
      headingFont,
      bodyFont,
    }
  }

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

  rules.push(
    `--font-display: ${fontStack(headingFont, `${quoteFontFamily(bodyFont)}, ui-sans-serif, system-ui, sans-serif`)}`,
  )
  rules.push(`--font-sans: ${fontStack(bodyFont, 'ui-sans-serif, system-ui, sans-serif')}`)

  return {
    style: rules.length ? rules.join('; ') : null,
    fontsHref: googleFontsHref([headingFont, bodyFont]),
    headingFont,
    bodyFont,
  }
}
