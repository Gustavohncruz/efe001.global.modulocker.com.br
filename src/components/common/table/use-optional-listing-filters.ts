import { useListingFilters } from '@/contexts/filters-context'

const noopFilters = {
  activeFilters: undefined,
  setActiveOffsetFilter: () => {},
  setActiveLimitFilter: () => {}
}

/**
 * @returns os filtros da listagem; fora de um `FiltersProvider`, `activeFilters`
 * vem `undefined` e os setters não fazem nada
 */
const useOptionalListingFilters = () => {
  try {
    return useListingFilters()
  } catch {
    return noopFilters
  }
}

export { useOptionalListingFilters }
