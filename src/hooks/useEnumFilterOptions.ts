import { useMemo } from 'react'
import { useGetFiltersAndOrders, type PageTitles } from '@/services/filters'
import { optionLabel, type FilterOption } from '@/helpers/filters'
import type { IFilter } from '@/types/common'

interface EnumFilterOptions {
  /** Valores que o backend enumera mas não devem virar filtro na tela. */
  hiddenValues?: string[]
}

/**
 * Opções de um filtro enumerado, vindas dos metadados de `/filters` da página.
 * Enquanto o endpoint não responde (ou quando ele não traz `enumLabels`), vale
 * a lista local `fallback` — que também serve de dicionário de rótulos para os
 * valores devolvidos pelo backend sem rótulo.
 */
const useEnumFilterOptions = (
  pageTitle: keyof typeof PageTitles,
  attribute: string,
  fallback: FilterOption[],
  { hiddenValues = [] }: EnumFilterOptions = {}
): FilterOption[] => {
  const { data: { filters: responseFilters } = {} } =
    useGetFiltersAndOrders(pageTitle)

  return useMemo(() => {
    const enumFilter = (responseFilters as IFilter[] | undefined)?.find(
      (filter) => filter.attribute === attribute
    )
    if (!enumFilter?.enumValues?.length)
      return fallback.filter(({ value }) => !hiddenValues.includes(value))

    // O mapeamento vem antes do filtro: `enumLabels` é posicional.
    const labels = enumFilter.enumLabels ?? []
    return enumFilter.enumValues
      .map((value, index) => ({
        value,
        label: labels[index] ?? optionLabel(fallback, value)
      }))
      .filter(({ value }) => !hiddenValues.includes(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseFilters, attribute, fallback, hiddenValues.join(',')])
}

export { useEnumFilterOptions }
