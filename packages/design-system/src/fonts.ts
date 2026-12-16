/**
 * Curated Google Fonts available for tenant Site Settings.
 * Values are the CSS font-family names used in design tokens.
 */
export const CURATED_FONTS = [
  { label: 'Syne', value: 'Syne' },
  { label: 'Source Sans 3', value: 'Source Sans 3' },
  { label: 'DM Sans', value: 'DM Sans' },
  { label: 'Space Grotesk', value: 'Space Grotesk' },
  { label: 'Outfit', value: 'Outfit' },
  { label: 'Fraunces', value: 'Fraunces' },
  { label: 'IBM Plex Sans', value: 'IBM Plex Sans' },
  { label: 'Libre Baskerville', value: 'Libre Baskerville' },
  { label: 'Newsreader', value: 'Newsreader' },
  { label: 'Manrope', value: 'Manrope' },
] as const

export type CuratedFontValue = (typeof CURATED_FONTS)[number]['value']

export const DEFAULT_HEADING_FONT: CuratedFontValue = 'Syne'
export const DEFAULT_BODY_FONT: CuratedFontValue = 'Source Sans 3'

export const CURATED_FONT_VALUES: readonly CuratedFontValue[] = CURATED_FONTS.map(
  (font) => font.value,
)

/** Payload / admin select options (mutable copy). */
export const CURATED_FONT_OPTIONS = CURATED_FONTS.map((font) => ({
  label: font.label,
  value: font.value,
}))

export function isCuratedFont(value: unknown): value is CuratedFontValue {
  return typeof value === 'string' && (CURATED_FONT_VALUES as readonly string[]).includes(value)
}

/** Resolve to a curated font, falling back when the value is unknown. */
export function resolveCuratedFont(
  value: string | null | undefined,
  fallback: CuratedFontValue,
): CuratedFontValue {
  const trimmed = value?.trim()
  if (trimmed && isCuratedFont(trimmed)) return trimmed
  return fallback
}
