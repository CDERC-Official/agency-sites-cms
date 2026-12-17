import { describe, expect, it } from 'vitest'
import { buildTenantThemeCss } from '@liskof-digital/design-system'

describe('buildTenantThemeCss', () => {
  it('maps primary, accent, secondary, and curated fonts to CSS variables', () => {
    const theme = buildTenantThemeCss({
      brandColor: '#172033',
      accentColor: '#c2410c',
      secondaryColor: '#28b8dc',
      headingFont: 'Syne',
      bodyFont: 'Source Sans 3',
    })

    expect(theme.style).toContain('--color-brand-ink: #172033')
    expect(theme.style).toContain('--color-brand-accent: #c2410c')
    expect(theme.style).toContain('--color-brand-secondary: #28b8dc')
    expect(theme.style).toContain("--font-display: Syne,")
    expect(theme.style).toContain("--font-sans: 'Source Sans 3',")
    expect(theme.fontsHref).toContain('family=Syne')
    expect(theme.fontsHref).toContain('family=Source+Sans+3')
  })

  it('produces distinct CSS for two tenants with identical block code assumptions', () => {
    const demo = buildTenantThemeCss({
      brandColor: '#172033',
      accentColor: '#c2410c',
      secondaryColor: '#28b8dc',
      headingFont: 'Syne',
      bodyFont: 'Source Sans 3',
    })

    const acme = buildTenantThemeCss({
      brandColor: '#0f3d2e',
      accentColor: '#d97706',
      secondaryColor: '#7c3aed',
      headingFont: 'Fraunces',
      bodyFont: 'DM Sans',
    })

    expect(demo.style).not.toEqual(acme.style)
    expect(demo.fontsHref).not.toEqual(acme.fontsHref)
    expect(acme.style).toContain('--color-brand-ink: #0f3d2e')
    expect(acme.style).toContain('--color-brand-accent: #d97706')
    expect(acme.style).toContain("--font-display: Fraunces,")
    expect(acme.style).toContain("--font-sans: 'DM Sans',")
  })

  it('falls back to curated defaults for unknown fonts and ignores invalid hex', () => {
    const theme = buildTenantThemeCss({
      brandColor: 'not-a-color',
      accentColor: '#abc',
      headingFont: 'Comic Sans MS',
      bodyFont: undefined,
    })

    expect(theme.style).not.toContain('--color-brand-ink')
    expect(theme.style).toContain('--color-brand-accent: #abc')
    expect(theme.headingFont).toBe('Syne')
    expect(theme.bodyFont).toBe('Source Sans 3')
  })
})
