/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import {
  IconFileTypeCsv,
  IconFileTypePdf,
  IconFileTypeXls
} from '@tabler/icons-react'
import {
  CustomTable,
  IconButton,
  RefreshButton,
  Spinner,
  Tooltip
} from '@/components/common'
import { SearchContainer } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import type { TransactionExportType } from '@/pages/condominiums/types'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import debounce from '@/helpers/debounce'
import { countActiveFilters, searchInputValue } from '@/helpers/filters'
import {
  useExportTransactionsService,
  useGetTransactionsService
} from '../services'
import {
  customColumns,
  TransactionsContextMenu,
  TransactionsFilters
} from '../components'
import { hasTransactionMenu } from '../helpers'
import { commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import {
  useServicesCondoContext,
  useTransactionMenuAccess
} from '../../helpers/condo-context'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const LIST_PATH = '/condominiums/condominiums'

const transactionsHeader = (goBack: string | undefined, condo?: string) =>
  ({
    ...commonHeaders.condominiums.transactions,
    breadcrumbs: condo ? ['Condomínios', condo] : ['Condomínios'],
    ...(goBack && { goBack })
  }) as ContentHeader

const TransactionsList = () => {
  const { theme } = useTheme()
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const condoListPath = useOriginPath(LIST_PATH)
  const { activeFilters, setActiveSearchFilterNoRegex } = useListingFilters()
  const menuAccess = useTransactionMenuAccess(condominiumId)

  const [filtersOpen, setFiltersOpen] = useState(false)

  const initialSearch = searchInputValue(activeFilters.search)

  const {
    transactionsData,
    transactionsInfo,
    getTransactions,
    loadingTransactions,
    refreshingTransactions
  } = useGetTransactionsService(activeFilters, condominiumId)
  const fetchingTransactions = loadingTransactions || refreshingTransactions

  const { exportTransactions, loadingExportTransactions } =
    useExportTransactionsService(activeFilters, condominiumId)

  useDebouncedSearch(getTransactions, [activeFilters])

  const handleSearch = useMemo(
    () =>
      debounce((e: React.ChangeEvent<HTMLInputElement>) => {
        const sanitized = e.target.value.replace(/[./-]/g, '')
        setActiveSearchFilterNoRegex(encodeURIComponent(sanitized))
      }),
    [setActiveSearchFilterNoRegex]
  )

  const activeFiltersCount = useMemo(
    () => countActiveFilters(activeFilters),
    [activeFilters]
  )

  const data = useMemo(
    () => ({ list: transactionsData || [], info: transactionsInfo }),
    [transactionsData, transactionsInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data.list.length ? customColumns() : []),
    [data.list]
  )

  const { condoName } = useServicesCondoContext(condominiumId)

  const exportFileLabel = useMemo(() => {
    const hasCondo = Boolean(condominiumId || activeFilters?.['condoId[eq]'])
    if (!hasCondo) return undefined

    const first = data.list[0]
    if (!first) return undefined

    return [
      first.condoDescription,
      activeFilters?.['mlSN[eq]']
        ? first.mlDescription || first.mlSN
        : undefined
    ]
      .filter(Boolean)
      .join(' ')
  }, [activeFilters, condominiumId, data.list])

  const handleExport = (format: TransactionExportType) =>
    exportTransactions(format, exportFileLabel)

  return (
    <ContentWrapper
      contentHeader={transactionsHeader(
        condominiumId ? condoListPath : undefined,
        condoName
      )}
    >
      <PageContent>
        <Spinner active={loadingExportTransactions} />

        <div className="mb-3.5 flex flex-col items-center justify-between gap-2 md:flex-row">
          <SearchContainer
            placeholder="Buscar encomendas"
            defaultValue={initialSearch}
            onChange={handleSearch}
            activeFiltersCount={activeFiltersCount}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
          />
          <div className="flex w-full items-center justify-between gap-1 md:justify-end">
            <div className="md:order-last">
              <RefreshButton
                onClick={() => getTransactions()}
                loading={fetchingTransactions}
              />
            </div>
            <div className="flex gap-0.5">
              <Tooltip text="Exportar Excel">
                <IconButton onClick={() => handleExport('xlsx')}>
                  <IconFileTypeXls size={22} color={theme.text.secondary} />
                </IconButton>
              </Tooltip>
              <Tooltip text="Exportar CSV">
                <IconButton onClick={() => handleExport('csv')}>
                  <IconFileTypeCsv size={22} color={theme.text.secondary} />
                </IconButton>
              </Tooltip>
              <Tooltip text="Exportar PDF">
                <IconButton onClick={() => handleExport('pdf')}>
                  <IconFileTypePdf size={22} color={theme.text.secondary} />
                </IconButton>
              </Tooltip>
            </div>
          </div>
        </div>

        <TransactionsFilters
          open={filtersOpen}
          resultsCount={data.info?.total}
        />

        <CustomTable
          columns={columns}
          data={data.list}
          loading={fetchingTransactions}
          paginated
          paginationInfo={data.info}
          renderRowAction={
            hasTransactionMenu(menuAccess)
              ? (row) => (
                  <TransactionsContextMenu
                    data={row.original}
                    access={menuAccess}
                    refetch={getTransactions}
                  />
                )
              : undefined
          }
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { TransactionsList }
