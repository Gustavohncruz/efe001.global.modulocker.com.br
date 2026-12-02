/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Pagination } from '@/types/common'
import { removeDigit, removePercent, validateValueTypeOf } from '../utils'

const pick = <T extends Record<string, any>>(
  obj: T,
  keys: string[],
): Partial<T> => {
  const result: any = {}
  for (const key of keys) {
    if (key in obj) result[key] = obj[key]
  }
  return result
}

const omit = <T extends Record<string, any>>(
  obj: T,
  keys: string | string[],
): Partial<T> => {
  const keysArr = Array.isArray(keys) ? keys : [keys]
  const result: any = { ...obj }
  for (const key of keysArr) delete result[key]
  return result
}

/**
 * @param value valor cru da URL
 * @param fallback valor usado quando a URL não traz um inteiro não negativo
 */
const urlNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value)
  return value && Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback
}

interface IFilters extends Pagination {
  [filterKey: string]: any
}

/** Os filtros como vão para a URL, sem depender da ordem das chaves. */
const canonical = (filters: Record<string, any>) =>
  Object.entries(filters)
    .filter(([, value]) => value != null)
    .map(([key, value]) => `${key}=${String(value)}`)
    .sort()
    .join('&')

interface ListingFiltersContextProps {
  setFiltersFetched: (isFetched: boolean) => void
  setActiveFilters: (filters: any) => void
  setActiveDynamicFilters: (dynamicFilters: any) => void
  setSearchPlaceholder: (placeholder: string) => void
  setActiveSortByFilter: (ordenation: string, attribute: string) => void
  setActiveLimitFilter: (limit: number) => void
  setActiveOffsetFilter: (offset: number) => void
  setActiveSearchFilter: (search: string) => void
  setActiveSearchFilterNoRegex: (search: string) => void
  setActiveCondoFilter: (search: string | undefined) => void
  clearActiveFilters: () => void
  filtersFetched: boolean
  searchPlaceholder: string
  activeFilters: any
  activeSortByOrdernation: string
  activeCondoFilter: string | undefined
  activeSortByAttribute: string
}

interface FiltersProviderProps {
  children: ReactNode
  initialOffset?: number
  initialLimit?: number
  defaultFilters?: Record<string, any>
  preservedFilterKeys?: string[]
  replaceHistory?: boolean
}

const ListingFiltersContext = createContext<ListingFiltersContextProps | null>(
  null,
)

export const FiltersProvider: React.FC<FiltersProviderProps> = ({
  children,
  initialOffset = 0,
  initialLimit = 20,
  defaultFilters,
  preservedFilterKeys,
  replaceHistory,
}) => {
  const location = useLocation()
  const navigate = useNavigate()

  const filtersFromSearch = (search: string): IFilters => {
    const parsedParams = Object.fromEntries(
      new URLSearchParams(search).entries(),
    )
    const urlSortByFilter =
      Object.keys(parsedParams).find((key) => key.startsWith('order')) ?? ''
    const normalizedParams = omit(parsedParams, [
      'offset',
      'limit',
      urlSortByFilter,
    ])

    return {
      offset: urlNumber(parsedParams.offset, initialOffset),
      limit: urlNumber(parsedParams.limit, initialLimit),
      ...(urlSortByFilter
        ? omit(
            defaultFilters ?? {},
            Object.keys(defaultFilters ?? {}).filter((key) =>
              key.startsWith('order'),
            ),
          )
        : defaultFilters),
      ...(urlSortByFilter && {
        [urlSortByFilter]: parsedParams[urlSortByFilter],
      }),
      ...normalizedParams,
    }
  }

  const initialValues = useMemo(() => filtersFromSearch(location.search), [])

  /**
   * Os filtros que o próprio provider gravou por último na URL. Uma URL com
   * outros filtros veio de fora (link do sininho para a mesma tela,
   * voltar/avançar) e passa a valer.
   */
  const writtenFilters = useRef<string | null>(null)

  const [filtersFetched, setFiltersFetched] = useState(false)
  const [activeFilters, setActiveFilters] = useState<IFilters>(initialValues)
  const [activeCondoFilter, setActiveCondoFilter] = useState<string>()
  const [searchPlaceholder, setSearchPlaceholder] = useState('')

  const activeSortByFilter = useMemo(
    () =>
      Object.keys(activeFilters).find((key) => key.startsWith('order')) ?? '',
    [activeFilters],
  )

  const coreFilters = [
    'offset',
    'limit',
    'search',
    activeSortByFilter,
    ...(preservedFilterKeys ?? []),
  ]

  const setActiveDynamicFilters = (dynamicFilters: IFilters) => {
    setActiveFilters((prevProps) => ({
      ...pick({ ...prevProps, offset: 0 }, coreFilters),
      ...dynamicFilters,
    }))
  }

  const setActiveSortByFilter = (ordenation: string, attribute: string) => {
    setActiveFilters(
      (prevProps) =>
        ({
          ...omit(prevProps, [activeSortByFilter]),
          [`order[${ordenation}]`]: attribute,
        }) as IFilters,
    )
  }

  const setActiveOffsetFilter = (offset: number) => {
    setActiveFilters((prevProps) => ({ ...prevProps, offset }))
  }

  const setActiveLimitFilter = (limit: number) => {
    setActiveFilters((prevProps) => ({ ...prevProps, limit }))
  }

  const setActiveSearchFilter = (search: string) => {
    const isNumeric = validateValueTypeOf(search)
    search = isNumeric ? removeDigit(search) : removePercent(search)

    setActiveFilters(
      (prevProps) =>
        (search
          ? { ...prevProps, offset: 0, search }
          : omit(prevProps, 'search')) as IFilters,
    )
  }

  const setActiveSearchFilterNoRegex = (search: string) => {
    setActiveFilters(
      (prevProps) =>
        (search
          ? { ...prevProps, offset: 0, search }
          : omit(prevProps, 'search')) as IFilters,
    )
  }

  const clearActiveFilters = () => {
    setActiveFilters((prevProps) => pick(prevProps, coreFilters) as IFilters)
  }

  useEffect(() => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(activeFilters)) {
      if (value != null) params.set(key, String(value))
    }
    writtenFilters.current = canonical(activeFilters)
    navigate(`?${params.toString()}`, {
      replace: replaceHistory,
      state: location.state,
    })
  }, [activeFilters])

  useEffect(() => {
    const urlParams = Object.fromEntries(
      new URLSearchParams(location.search).entries(),
    )
    if (
      writtenFilters.current === null ||
      canonical(urlParams) === writtenFilters.current
    )
      return

    setActiveFilters(filtersFromSearch(location.search))
  }, [location.search])

  useEffect(() => {
    if (
      activeCondoFilter &&
      !Object.keys(activeFilters).some((f) => f.includes('condo'))
    ) {
      setActiveCondoFilter(undefined)
    }
  }, [activeCondoFilter])

  return (
    <ListingFiltersContext.Provider
      value={{
        setFiltersFetched,
        setActiveFilters,
        setActiveDynamicFilters,
        setSearchPlaceholder,
        setActiveSortByFilter,
        setActiveLimitFilter,
        setActiveOffsetFilter,
        setActiveSearchFilter,
        setActiveSearchFilterNoRegex,
        setActiveCondoFilter,
        clearActiveFilters,
        filtersFetched,
        activeCondoFilter,
        searchPlaceholder,
        activeFilters,
        activeSortByOrdernation:
          activeSortByFilter.match(/\[(.*)\]/)?.[1] ?? '',
        activeSortByAttribute: activeFilters[activeSortByFilter],
      }}
    >
      {children}
    </ListingFiltersContext.Provider>
  )
}

export const useListingFilters = () => {
  const context = useContext(ListingFiltersContext)
  if (!context) {
    throw new Error('useListingFilters must be used within a FiltersProvider')
  }
  return context
}
