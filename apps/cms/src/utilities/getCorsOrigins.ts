import { getServerSideURL } from './getURL'

/**
 * Frontend origins allowed to call the Payload REST API.
 *
 * Local multi-tenant hosts use `*.localhost:3001`. Those can't be listed exhaustively
 * at config time, so development defaults to `*`. Production should set `CORS_ORIGINS`
 * (comma-separated) to the real tenant frontend origins.
 */
export function getCorsOrigins(): '*' | string[] {
  const fromEnv = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  if (fromEnv.includes('*')) return '*'

  // Tenant domains are dynamic; Payload's multi-tenant example uses open CORS for the
  // same reason. Keep production locked down unless CORS_ORIGINS is set.
  if (process.env.NODE_ENV !== 'production') return '*'

  return [
    ...new Set(
      [getServerSideURL(), 'http://localhost:3000', 'http://localhost:3001', ...fromEnv].filter(
        Boolean,
      ),
    ),
  ]
}
