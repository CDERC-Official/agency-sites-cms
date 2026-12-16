/** Remove trailing slashes while preserving a URL's optional base path. */
export function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, '')
}

export { cn } from './cn'
export { getCmsHref, getMediaUrl, isExternalHref } from './cms'
export type {
  CmsLinkFields,
  CmsLinkReference,
  CmsLinkRelationTo,
  CmsMediaLike,
} from './cms'
export { expandEventOccurrences } from './events'
export type { ExpandEventOccurrencesOptions } from './events'
