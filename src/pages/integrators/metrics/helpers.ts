import type { StatTone } from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import type { IntegratorWindow, ProblemType } from '@/pages/integrators/types'

export const WINDOWS: IntegratorWindow[] = ['24h', '7d', '15d', '30d']

/** Tipos de problema que vivem em tbl_008 e são filtrados pelo /deliveries. */
export const TIPOS_NOTIFICACAO: ProblemType[] = [
  'never-delivered',
  'send-error',
  'wpp-failed',
  'wpp-pending'
]

/** Rótulo e severidade de cada tipo de problema, numa fonte só. */
export const PROBLEM_LABELS: Record<
  ProblemType,
  { label: string; tone: StatTone }
> = {
  'callback-failed': { label: 'Callback recusado', tone: 'error' },
  'never-delivered': { label: 'Nunca entregue', tone: 'error' },
  'send-error': { label: 'Erro no envio', tone: 'error' },
  'wpp-failed': { label: 'WhatsApp travado', tone: 'error' },
  'wpp-pending': { label: 'WhatsApp pendente', tone: 'warning' },
  'api-error': { label: 'Erro de API', tone: 'warning' }
}

export const dataHora = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString('pt-BR') : '—'

export const numero = (value?: number | null) =>
  value === undefined || value === null ? '—' : value.toLocaleString('pt-BR')

/** Taxa de sucesso: 99% ou mais é saudável, 95% é atenção, abaixo é problema. */
export const taxaTone = (taxa: number): StatTone =>
  taxa >= 99 ? 'success' : taxa >= 95 ? 'warning' : 'error'

/** Código HTTP: 2xx é sucesso, 4xx atenção, 5xx e ausente é erro. */
export const httpTone = (code?: number): StatTone =>
  !code || code >= 500 ? 'error' : code >= 400 ? 'warning' : 'success'

/**
 * Paginação do contexto de listagem traduzida para o que o ews015 espera: a
 * `DataTable` grava `offset`/`limit` nos filtros ativos, os endpoints recebem
 * `page` 1-based.
 */
export const useMetricsPaging = () => {
  const { activeFilters } = useListingFilters()

  const limit = Number(activeFilters.limit) || 20
  const offset = Number(activeFilters.offset) || 0

  return { limit, offset, page: Math.floor(offset / limit) + 1 }
}
