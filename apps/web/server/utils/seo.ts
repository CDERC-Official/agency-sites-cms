import type { H3Event } from 'h3'
import type { CmsLocale, Tenant } from '@liskof-digital/types'
import {
  DEFAULT_CMS_LOCALE,
  isCmsLocale,
  tenantHasCollection,
} from '@liskof-digital/types'
import { findCollection, mergeWhere } from '../../app/utils/payload'
import { withLocalePrefix } from '../../app/utils/localePath'

export type SitemapEntry = {
  loc: string
  lastmod?: string
}

type SitemapDoc = {
  slug?: string | null
  updatedAt?: string | null
}

export function getSiteOrigin(event: H3Event): string {
  return getRequestURL(event).origin
}

export function requireTenant(event: H3Event): Tenant {
  const tenant = event.context.tenant
  if (!tenant) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Unknown tenant',
    })
  }
  return tenant
}

function tenantLocales(tenant: Tenant): CmsLocale[] {
  const enabled = tenant.enabledLocales?.filter(isCmsLocale) ?? []
  if (enabled.length > 0) return enabled
  return [DEFAULT_CMS_LOCALE]
}

async function fetchPublishedSlugs(
  collection: string,
  tenantId: number,
  locale: CmsLocale,
): Promise<SitemapDoc[]> {
  const result = await findCollection<SitemapDoc>(collection, {
    depth: 0,
    limit: 1000,
    pagination: false,
    locale,
    fallbackLocale: DEFAULT_CMS_LOCALE,
    select: {
      slug: true,
      updatedAt: true,
    },
    where: mergeWhere(
      {
        tenant: {
          equals: tenantId,
        },
      },
      {
        _status: {
          equals: 'published',
        },
      },
    ),
  })

  return result.docs
}

function toAbsoluteUrl(origin: string, path: string): string {
  if (path === '/') return `${origin}/`
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`
}

export async function buildTenantSitemapEntries(
  tenant: Tenant,
  origin: string,
): Promise<SitemapEntry[]> {
  const dateFallback = new Date().toISOString()
  const locales = tenantLocales(tenant)
  const entries: SitemapEntry[] = []

  for (const locale of locales) {
    entries.push(
      { loc: toAbsoluteUrl(origin, withLocalePrefix('/', locale)), lastmod: dateFallback },
      { loc: toAbsoluteUrl(origin, withLocalePrefix('/posts', locale)), lastmod: dateFallback },
    )

    const [pages, posts] = await Promise.all([
      fetchPublishedSlugs('pages', tenant.id, locale),
      fetchPublishedSlugs('posts', tenant.id, locale),
    ])

    for (const page of pages) {
      if (!page.slug) continue
      entries.push({
        loc: toAbsoluteUrl(origin, withLocalePrefix(`/${page.slug}`, locale)),
        lastmod: page.updatedAt || dateFallback,
      })
    }

    for (const post of posts) {
      if (!post.slug) continue
      entries.push({
        loc: toAbsoluteUrl(origin, withLocalePrefix(`/posts/${post.slug}`, locale)),
        lastmod: post.updatedAt || dateFallback,
      })
    }

    if (tenantHasCollection(tenant, 'events')) {
      entries.push({
        loc: toAbsoluteUrl(origin, withLocalePrefix('/events', locale)),
        lastmod: dateFallback,
      })

      const events = await fetchPublishedSlugs('events', tenant.id, locale)
      for (const eventDoc of events) {
        if (!eventDoc.slug) continue
        entries.push({
          loc: toAbsoluteUrl(origin, withLocalePrefix(`/events/${eventDoc.slug}`, locale)),
          lastmod: eventDoc.updatedAt || dateFallback,
        })
      }
    }

    if (tenantHasCollection(tenant, 'team')) {
      entries.push({
        loc: toAbsoluteUrl(origin, withLocalePrefix('/team', locale)),
        lastmod: dateFallback,
      })

      const team = await fetchPublishedSlugs('team', tenant.id, locale)
      for (const member of team) {
        if (!member.slug) continue
        entries.push({
          loc: toAbsoluteUrl(origin, withLocalePrefix(`/team/${member.slug}`, locale)),
          lastmod: member.updatedAt || dateFallback,
        })
      }
    }
  }

  return entries
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const lastmod = entry.lastmod
        ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
        : ''
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${lastmod}\n  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

export function renderRobotsTxt(origin: string): string {
  return `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`
}
