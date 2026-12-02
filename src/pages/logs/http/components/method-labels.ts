import type { StatTone } from '@/components/common'
import type { HttpLogMethod } from '../../types'

const methodTone: Record<HttpLogMethod, StatTone> = {
  GET: 'primary',
  POST: 'success',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'error',
  HEAD: 'default',
  OPTIONS: 'default'
}

export const getHttpMethodTone = (method?: HttpLogMethod): StatTone =>
  (method && methodTone[method]) ?? 'default'

export const getHttpStatusTone = (code?: number): StatTone => {
  if (!code) return 'default'
  if (code >= 500) return 'error'
  if (code >= 400) return 'warning'
  if (code >= 200 && code < 300) return 'success'
  return 'default'
}
