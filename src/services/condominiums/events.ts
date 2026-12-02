import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { PaginationInfo } from '@/types/common'
import type {
  EventExportType,
  IEventsResponse
} from '@/pages/condominiums/events/types'
import { buildTransactionsSearchBody } from './transactions'

const EXPORT_EXT: Record<Exclude<EventExportType, 'pdf'>, string> = {
  xlsx: 'xlsx',
  csv: 'csv'
}

/** Baixa um blob como arquivo nomeado (best-effort). */
const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

export interface IEventSearchFilter {
  attribute: string
  label: string
  type: string
  operators: string[]
  enumValues?: string[]
  humanize?: Record<string, string>
  orderable?: boolean
}

/** Metadados dos filtros de busca — popula o filtro de tipos de evento. */
export const useGetEventSearchFilters = () => {
  const { data, ...rest } = useGet({
    url: '/modulocker-event/search/filters'
  })

  return {
    data: data as { filters: IEventSearchFilter[]; orders: unknown[] } | undefined,
    ...rest
  }
}

/** Info paginado dos eventos, com `facets` opcional (contagem por tipo). */
export type IEventsPageInfo = PaginationInfo & {
  facets?: { event?: Record<string, number> }
}

export interface IEventsSearchResult {
  data: IEventsResponse[]
  info: IEventsPageInfo
}

/**
 * Busca pontual de uma página de eventos (chunk) para o scroll infinito.
 * `opts.facets` (ex.: ['event']) pede a agregação por tipo no mesmo request.
 */
export const useSearchEventsPage = () => {
  const { mutate } = useMutate('/modulocker-event/search', 'POST')

  const fetchPage = async (
    params: Record<string, unknown>,
    opts?: { facets?: string[] }
  ): Promise<IEventsSearchResult | undefined> => {
    const body = buildTransactionsSearchBody(params) as Record<string, unknown>
    if (opts?.facets?.length) body.facets = opts.facets
    return (await mutate({ data: body })) as IEventsSearchResult | undefined
  }

  return { fetchPage }
}

/** Exporta os eventos filtrados (xlsx/csv baixam; pdf abre em nova aba). */
export const useExportEvents = (defaultParams?: Record<string, unknown>) => {
  const { mutate, ...rest } = useMutate('/modulocker-event/search', 'POST')

  const exportEvents = async (
    exportType: EventExportType,
    overrideParams?: Record<string, unknown>,
    fileLabel?: string
  ) => {
    const params = overrideParams ?? defaultParams
    const blob = (await mutate({
      params: { export: exportType },
      data: buildTransactionsSearchBody(params),
      responseType: 'blob'
    })) as Blob | undefined

    if (!blob) return

    if (exportType === 'pdf') {
      const url = window.URL.createObjectURL(
        new Blob([blob], { type: 'application/pdf' })
      )
      window.open(url, '_blank')
      return
    }

    downloadBlob(blob, `${fileLabel || 'eventos'}.${EXPORT_EXT[exportType]}`)
  }

  return { mutate: exportEvents, ...rest }
}
