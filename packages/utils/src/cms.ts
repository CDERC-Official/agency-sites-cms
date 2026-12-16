export type CmsLinkReferenceFields = {
  relationTo?: 'pages' | 'posts' | 'events' | 'team' | null
  value?:
    | {
        slug?: string | null
      }
    | string
    | number
    | null
}

export type CmsLinkReference = CmsLinkReferenceFields | null

export type CmsLinkFields = {
  type?: ('reference' | 'custom') | null
  url?: string | null
  reference?: CmsLinkReference
}

const collectionHrefPrefix: Record<
  NonNullable<CmsLinkReferenceFields['relationTo']>,
  string
> = {
  pages: '',
  posts: '/posts',
  events: '/events',
  team: '/team',
}

/** Resolve a Payload CMS link field to a frontend href. */
export function getCmsHref(link?: CmsLinkFields | null): string | null {
  if (!link) return null

  if (link.type === 'reference' && link.reference) {
    const value = link.reference.value
    if (typeof value === 'object' && value?.slug) {
      const slug = value.slug
      const relationTo = link.reference.relationTo || 'pages'
      const prefix = collectionHrefPrefix[relationTo] ?? ''
      if (relationTo === 'pages') {
        // Canonical home lives at locale root, not /home.
        return slug === 'home' ? '/' : `/${slug}`
      }
      return `${prefix}/${slug}`
    }
    return null
  }

  return link.url ?? null
}

/** True when an href should not receive a locale path prefix. */
export function isExternalHref(href: string): boolean {
  return (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#')
  )
}

export type CmsMediaLike = {
  url?: string | null
  thumbnailURL?: string | null
  sizes?: Record<string, { url?: string | null } | null | undefined> | null
} | null

/** Build an absolute media URL from Payload media + CMS base URL. */
export function getMediaUrl(
  media: CmsMediaLike | number | string | null | undefined,
  baseUrl: string,
  size?: string,
): string | null {
  if (!media || typeof media === 'number' || typeof media === 'string') return null

  const sized = size ? media.sizes?.[size]?.url : undefined
  const path = sized || media.url || media.thumbnailURL
  if (!path) return null

  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = baseUrl.replace(/\/+$/, '')
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}
