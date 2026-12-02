import { useMemo, type FC } from 'react'
import { useListingFilters } from '@/contexts/filters-context'
import { FilterButton } from './filter-panel'

interface FilterPillOption {
  label: string
  attribute: string
  operator: string // 'eq' | 'like' | 'in' | 'gte' | ...
  value: string | number | boolean
}

interface FilterPillsProps {
  options: FilterPillOption[]
  allLabel?: string
  /**
   * Impede desmarcar a pílula ativa — para o recorte que a listagem sempre tem,
   * e cuja ausência não significa "todos" (ex.: um estado que o backend aplica
   * implicitamente quando o filtro não vai no request).
   */
  required?: boolean
}

const buildFilterKey = ({ attribute, operator }: FilterPillOption) =>
  `${attribute}[${operator}]`

const omit = (obj: Record<string, unknown>, keys: string[]) => {
  const result = { ...obj }
  for (const key of keys) delete result[key]
  return result
}

const FilterPills: FC<FilterPillsProps> = ({ options, allLabel, required }) => {
  const { activeFilters, setActiveFilters } = useListingFilters()

  const groupKeys = useMemo(() => options.map(buildFilterKey), [options])

  const activeOption = useMemo(
    () =>
      options.find(
        (option) =>
          String(activeFilters[buildFilterKey(option)]) === String(option.value)
      ),
    [options, activeFilters]
  )

  const selectOption = (option: FilterPillOption) => {
    setActiveFilters((prevFilters: Record<string, unknown>) => ({
      ...omit(prevFilters, groupKeys),
      offset: 0,
      [buildFilterKey(option)]: String(option.value)
    }))
  }

  const clearGroup = () => {
    setActiveFilters((prevFilters: Record<string, unknown>) => ({
      ...omit(prevFilters, groupKeys),
      offset: 0
    }))
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {allLabel && (
        <FilterButton
          tone="tinted"
          size="md"
          active={!activeOption}
          onClick={clearGroup}
        >
          {allLabel}
        </FilterButton>
      )}
      {options.map((option) => {
        const isActive = activeOption === option

        return (
          <FilterButton
            key={buildFilterKey(option) + option.value}
            tone="tinted"
            size="md"
            active={isActive}
            onClick={() =>
              isActive && !required ? clearGroup() : selectOption(option)
            }
          >
            {option.label}
          </FilterButton>
        )
      })}
    </div>
  )
}

export { FilterPills }
export type { FilterPillsProps, FilterPillOption }
