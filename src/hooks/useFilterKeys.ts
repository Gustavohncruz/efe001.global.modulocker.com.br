/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback } from 'react'
import { useListingFilters } from '@/contexts/filters-context'
import { omitKeys, type FilterValue } from '@/helpers/filters'

/**
 * Escrita nos filtros ativos no formato usado pelos painéis de filtro: remove
 * as chaves do grupo que está mudando, volta para a primeira página e grava os
 * novos valores — a listagem reage e refaz o request.
 *
 * Os filtros ativos são a fonte única de verdade (já persistida na URL), então
 * os painéis derivam a seleção de `activeFilters` em vez de manter estado
 * próprio: a seleção sobrevive a refresh e a deep-link.
 */
const useFilterKeys = () => {
  const { activeFilters, setActiveFilters } = useListingFilters()

  const setKeys = useCallback(
    (remove: string[], set?: Record<string, FilterValue>) =>
      setActiveFilters((prev: Record<string, any>) => ({
        ...omitKeys(prev, remove),
        offset: 0,
        ...set
      })),
    [setActiveFilters]
  )

  return { activeFilters, setKeys }
}

export { useFilterKeys }
