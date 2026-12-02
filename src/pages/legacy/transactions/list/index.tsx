/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import {
  CustomTable,
  FilterPills,
  RefreshButton,
  type FilterPillOption
} from '@/components/common'
import { Search } from '@/components/common/search'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { commonHeaders } from '@/helpers/headers'
import { useLoginStore } from '@/store'
import { useOriginPath } from '@/hooks/useOriginPath'
import {
  useServicesCondoContext,
  useTransactionMenuAccess
} from '@/pages/condominiums/helpers/condo-context'
import { hasTransactionMenu } from '@/pages/condominiums/helpers'
import { useGetLegacyTransactionsService } from '../services'
import { customColumns, LegacyTransactionsContextMenu } from '../components'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const CONDO_TRANSACTIONS_PATH = '/condominiums/condominiums/transactions'
const CONDO_LIST_PATH = '/condominiums/condominiums'

const STATE_PILLS: FilterPillOption[] = [
  { label: 'Aguardando retirada', value: 'WAITING_PICKUP' },
  { label: 'Expirada', value: 'EXPIRED' },
  { label: 'Cancelada', value: 'CANCELED' },
  { label: 'Coletada', value: 'COLLECTED' },
  { label: 'Porta aberta na entrega', value: 'DOOR_OPEN' }
].map((pill) => ({ ...pill, attribute: 'status', operator: 'eq' }))

/**
 * @param goBack rota de retorno; ausente quando a tela não foi aberta a partir de um condomínio
 */
const legacyTransactionsHeader = (goBack?: string, condoName?: string) =>
  ({
    ...commonHeaders.legacy.transactions,
    ...(goBack && {
      breadcrumbs: condoName ? ['Condomínios', condoName] : ['Condomínios'],
      goBack
    })
  }) as ContentHeader

const LegacyTransactionsList = () => {
  const { activeFilters } = useListingFilters()
  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'
  const { pathname } = useLocation()
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const condoListPath = useOriginPath(CONDO_LIST_PATH)
  const fromCondominium = pathname.startsWith(CONDO_TRANSACTIONS_PATH)
  const { condoName } = useServicesCondoContext(
    fromCondominium ? condominiumId : undefined
  )
  const condoMenuAccess = useTransactionMenuAccess(
    fromCondominium ? condominiumId : undefined
  )
  const menuAccess = useMemo(
    () => ({ ...condoMenuAccess, showDetails: isBackoffice }),
    [condoMenuAccess, isBackoffice]
  )

  const {
    transactionsData,
    transactionsInfo,
    getLegacyTransactions,
    loadingTransactions,
    refreshingTransactions
  } = useGetLegacyTransactionsService(activeFilters, condominiumId)
  const fetchingTransactions = loadingTransactions || refreshingTransactions

  useDebouncedSearch(getLegacyTransactions, [activeFilters, condominiumId])

  const data = useMemo(
    () => ({ list: transactionsData || [], info: transactionsInfo }),
    [transactionsData, transactionsInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data.list.length ? customColumns() : []),
    [data.list]
  )

  return (
    <ContentWrapper
      contentHeader={legacyTransactionsHeader(
        fromCondominium ? condoListPath : undefined,
        condoName
      )}
    >
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getLegacyTransactions()}
            refreshing={fetchingTransactions}
            filters={PageTitles.LEGACY_TRANSACTIONS}
          />
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <FilterPills options={STATE_PILLS} allLabel="Todas" />
          <RefreshButton
            onClick={() => getLegacyTransactions()}
            loading={fetchingTransactions}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data.list}
          loading={fetchingTransactions}
          paginated
          paginationInfo={data.info}
          renderRowAction={
            hasTransactionMenu(menuAccess)
              ? (row) => (
                  <LegacyTransactionsContextMenu
                    data={row.original}
                    access={menuAccess}
                    refetch={getLegacyTransactions}
                  />
                )
              : undefined
          }
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { LegacyTransactionsList }
