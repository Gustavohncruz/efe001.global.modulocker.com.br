import { useMemo } from 'react'
import { IconFilter } from '@tabler/icons-react'
import { InputSearch } from '@/components/form'
import { Badge } from '../badge'
import { IconButton } from '../icon-button'
import { FilterPills, type FilterPillsProps } from '../filter-pills'
import { RefreshButton } from '../refresh-button'
import { Tooltip } from '../tooltip'
import { useTheme } from '@/theme'
import { useListingFilters } from '@/contexts/filters-context'
import debounce from '@/helpers/debounce'
import { countActiveFilters, searchInputValue } from '@/helpers/filters'
import type { PageTitles } from '@/services/filters'
import { Filter } from './filter'
import { SortBy, type ISortByOption } from './sortby'
import classNames from 'classnames'

// Chaves de controle que não contam como filtro aplicado no contador do botão.
interface SearchProps {
  filters: keyof typeof PageTitles
  noSearchInput?: boolean
  ignoredFilterKeys?: string[]
  noFilterButton?: boolean
  noSortByButton?: boolean
  filterMode?: 'button' | 'text'
  orderbyMode?: 'button' | 'text'
  /**
   * Painel de filtros inline (no lugar do drawer): a página controla a
   * visibilidade e renderiza o painel logo abaixo da busca. Quando informado,
   * o botão de filtros passa a alternar esse painel.
   */
  filtersOpen?: boolean
  onToggleFilters?: () => void
  onRefresh?: () => void
  refreshing?: boolean
  /**
   * Fileira de pílulas de filtro rápido exibida abaixo da busca. Sem ela nada
   * é renderizado — a listagem que não tem recorte fixo continua só com o
   * drawer.
   */
  filterPills?: FilterPillsProps
  sortOptions?: ISortByOption[]
  className?: string
}

const Search = ({
  filters,
  noSearchInput,
  ignoredFilterKeys,
  noFilterButton,
  noSortByButton,
  filterMode,
  orderbyMode,
  onToggleFilters,
  onRefresh,
  refreshing = false,
  filterPills,
  sortOptions,
  className
}: SearchProps) => {
  const { isMobile, isTablet, theme } = useTheme()

  const reducedView = isMobile || isTablet
  const inlineRefresh = reducedView && !!onRefresh

  const { activeFilters, searchPlaceholder, setActiveSearchFilterNoRegex } =
    useListingFilters()

  const initialSearch = searchInputValue(activeFilters.search)

  const activeFiltersCount = useMemo(
    () => countActiveFilters(activeFilters, ignoredFilterKeys),
    [activeFilters, ignoredFilterKeys]
  )

  const handleSearch = useMemo(
    () =>
      debounce((e: React.ChangeEvent<HTMLInputElement>) => {
        const sanitized = e.target.value.replace(/[./-]/g, '')
        setActiveSearchFilterNoRegex(encodeURIComponent(sanitized))
      }),
    [setActiveSearchFilterNoRegex]
  )

  const content = (
    <>
      {orderbyMode !== 'text' && !noSearchInput && (
        <InputSearch
          placeholder={searchPlaceholder}
          defaultValue={initialSearch}
          onChange={handleSearch}
        />
      )}

      <div
        className={classNames('flex items-center gap-1', {
          'flex-1': inlineRefresh
        })}
      >
        <div className="flex items-center gap-1">
          {!noFilterButton && (
            <div className="flex h-fit">
              {onToggleFilters ? (
                <Tooltip text="Filtros">
                  <IconButton onClick={onToggleFilters}>
                    <Badge count={activeFiltersCount}>
                      <IconFilter size={22} color={theme.text.secondary} />
                    </Badge>
                  </IconButton>
                </Tooltip>
              ) : (
                <Filter pageTitles={filters} mode={filterMode} />
              )}
            </div>
          )}

          {!noSortByButton && (
            <div className="flex h-fit">
              <SortBy
                pageTitles={filters}
                mode={orderbyMode}
                options={sortOptions}
              />
            </div>
          )}
        </div>

        {inlineRefresh && (
          <RefreshButton onClick={onRefresh} loading={refreshing} />
        )}
      </div>
    </>
  )

  if (!filterPills)
    return (
      <div
        className={classNames(
          'flex gap-1',
          {
            'w-1/2': !className,
            'w-full flex-col': isMobile && !className
          },
          className
        )}
      >
        {content}
      </div>
    )

  return (
    <div
      className={classNames(
        'flex flex-col gap-2',
        {
          'w-1/2': !className,
          'w-full': isMobile && !className
        },
        className
      )}
    >
      <div
        className={classNames('flex gap-1', { 'w-full flex-col': isMobile })}
      >
        {content}
      </div>

      <FilterPills {...filterPills} />
    </div>
  )
}

export { Search }
export type { ISortByOption }
