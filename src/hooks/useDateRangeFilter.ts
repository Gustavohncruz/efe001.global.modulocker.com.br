import { useMemo } from 'react'
import {
  dateRangeKeys,
  dateRangeValues,
  formatChipDate,
  readDateRange,
  type ActiveChip,
  type DateRangeKeys
} from '@/helpers/filters'
import { useFilterKeys } from './useFilterKeys'

interface DateRangeFilter {
  keys: DateRangeKeys
  startDate?: Date
  endDate?: Date
  /** Grava o período; sem datas, limpa o filtro. */
  apply: (start?: Date | null, end?: Date | null) => void
  /** Chips "De:" / "Até:" das datas preenchidas. */
  chips: ActiveChip[]
}

/**
 * Filtro de período sobre um atributo de data (ex.: `createdAt`): lê o
 * intervalo do filtro ativo, aplica no operador certo (`between`/`gte`/`lte`)
 * e devolve os chips prontos para o `FilterPanel`.
 *
 * Painéis com regras extras em cima do período (encomendas, que redistribuem
 * o intervalo entre as datas por evento) usam os helpers de `@/helpers/filters`
 * diretamente em vez deste hook.
 */
const useDateRangeFilter = (attribute: string): DateRangeFilter => {
  const { activeFilters, setKeys } = useFilterKeys()

  const keys = useMemo(() => dateRangeKeys(attribute), [attribute])
  const [startDate, endDate] = useMemo(
    () => readDateRange(activeFilters, keys),
    [activeFilters, keys]
  )

  const apply = (start?: Date | null, end?: Date | null) =>
    setKeys(keys.all, dateRangeValues(keys, start, end))

  const chips: ActiveChip[] = [
    ...(startDate
      ? [
          {
            id: keys.gte,
            label: `De: ${formatChipDate(startDate)}`,
            onRemove: () => apply(undefined, endDate)
          }
        ]
      : []),
    ...(endDate
      ? [
          {
            id: keys.lte,
            label: `Até: ${formatChipDate(endDate)}`,
            onRemove: () => apply(startDate, undefined)
          }
        ]
      : [])
  ]

  return { keys, startDate, endDate, apply, chips }
}

export { useDateRangeFilter }
export type { DateRangeFilter }
