import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { DelphiHistoryType } from '@/pages/environment/types'
import { isHistoryType, todayInTz } from '../helpers'

export const ALL = 'todos'

export interface HistoryFilters {
  type: DelphiHistoryType
  start: string
  end: string
  service: string
  category: string
  offset: number
}

const PARAM: Record<keyof HistoryFilters, string> = {
  type: 'tipo',
  start: 'de',
  end: 'ate',
  service: 'servico',
  category: 'categoria',
  offset: 'offset'
}

/**
 * @returns os filtros da aba Histórico, lidos da URL (datas em `AAAA-MM-DD`); toda troca de filtro volta à primeira página
 */
export const useHistoryFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const today = todayInTz()
  const type = searchParams.get(PARAM.type)

  const filters: HistoryFilters = {
    type: isHistoryType(type) ? type : 'eventos',
    start: searchParams.get(PARAM.start) || today,
    end: searchParams.get(PARAM.end) ?? today,
    service: searchParams.get(PARAM.service) || ALL,
    category: searchParams.get(PARAM.category) || ALL,
    offset: Number(searchParams.get(PARAM.offset)) || 0
  }

  const setFilters = useCallback(
    (next: Partial<HistoryFilters>) =>
      setSearchParams(
        (params) => {
          const merged = { offset: 0, ...next }
          Object.entries(merged).forEach(([key, value]) => {
            const name = PARAM[key as keyof HistoryFilters]
            if (value === ALL || value === 0) params.delete(name)
            else params.set(name, String(value))
          })
          return params
        },
        { replace: true }
      ),
    [setSearchParams]
  )

  return { filters, setFilters }
}
