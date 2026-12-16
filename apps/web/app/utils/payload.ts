import type { PaginatedResult, PayloadQuery } from '@liskof-digital/types'
import { normalizeBaseUrl } from '@liskof-digital/utils'

function getPayloadConfig() {
  const config = useRuntimeConfig()
  return {
    baseUrl: normalizeBaseUrl(config.public.payloadUrl),
    apiToken: config.payloadApiToken as string,
  }
}

function buildHeaders(apiToken: string): HeadersInit | undefined {
  if (!apiToken) return undefined
  return {
    Authorization: `users API-Key ${apiToken}`,
  }
}

export function mergeWhere(
  ...conditions: Array<Record<string, unknown> | undefined | null>
): Record<string, unknown> | undefined {
  const parts = conditions.filter(
    (condition): condition is Record<string, unknown> =>
      Boolean(condition) && Object.keys(condition as object).length > 0,
  )

  if (parts.length === 0) return undefined
  if (parts.length === 1) return parts[0]
  return { and: parts }
}

function toSearchParams(query: PayloadQuery = {}): Record<string, string> {
  const params: Record<string, string> = {}

  if (query.depth !== undefined) params.depth = String(query.depth)
  if (query.limit !== undefined) params.limit = String(query.limit)
  if (query.page !== undefined) params.page = String(query.page)
  if (query.sort) params.sort = query.sort
  if (query.pagination !== undefined) params.pagination = String(query.pagination)
  if (query.locale) params.locale = query.locale
  if (query.fallbackLocale !== undefined) {
    params.fallbackLocale =
      query.fallbackLocale === false ? 'false' : query.fallbackLocale
  }

  if (query.where) {
    flattenWhere(query.where, 'where', params)
  }

  if (query.select) {
    flattenSelect(query.select, 'select', params)
  }

  return params
}

function flattenWhere(
  value: unknown,
  prefix: string,
  params: Record<string, string>,
): void {
  if (value === null || value === undefined) return

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      flattenWhere(item, `${prefix}[${index}]`, params)
    })
    return
  }

  if (typeof value !== 'object') {
    params[prefix] = String(value)
    return
  }

  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    flattenWhere(nested, `${prefix}[${key}]`, params)
  }
}

function flattenSelect(
  value: Record<string, unknown>,
  prefix: string,
  params: Record<string, string>,
): void {
  for (const [field, include] of Object.entries(value)) {
    if (include === true) {
      params[`${prefix}[${field}]`] = 'true'
    } else if (include && typeof include === 'object') {
      flattenSelect(include as Record<string, unknown>, `${prefix}[${field}]`, params)
    }
  }
}

export async function findCollection<T>(
  collection: string,
  query: PayloadQuery = {},
): Promise<PaginatedResult<T>> {
  const { baseUrl, apiToken } = getPayloadConfig()

  return $fetch<PaginatedResult<T>>(`${baseUrl}/api/${collection}`, {
    headers: buildHeaders(apiToken),
    query: toSearchParams({
      depth: 1,
      limit: 100,
      ...query,
    }),
  })
}

export async function findBySlug<T>(
  collection: string,
  slug: string,
  query: PayloadQuery = {},
): Promise<T | null> {
  const result = await findCollection<T>(collection, {
    ...query,
    limit: 1,
    where: mergeWhere(query.where, {
      slug: {
        equals: slug,
      },
    }),
  })

  return result.docs[0] ?? null
}

export async function findGlobal<T>(slug: string, query: PayloadQuery = {}): Promise<T> {
  const { baseUrl, apiToken } = getPayloadConfig()

  const result = await $fetch<T>(`${baseUrl}/api/globals/${slug}`, {
    headers: buildHeaders(apiToken),
    query: toSearchParams({
      depth: 1,
      ...query,
    }),
  })

  return result as T
}
