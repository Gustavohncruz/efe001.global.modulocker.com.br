/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef, Row } from '@tanstack/react-table'
import {
  AddItemButton,
  CustomTable,
  FilterPills,
  RefreshButton,
  Search
} from '@/components/common'
import type { FilterPillOption } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import { PageTitles } from '@/services/filters'
import { useGetContractsService } from '../services'
import { ContractsContextMenu, customColumns } from '../components'
import {
  CONTRACT_PAYMENT_STATUS_LABEL,
  CONTRACT_PAYMENT_STATUS_ORDER,
  CONTRACT_STATUS_LABEL,
  CONTRACT_STATUS_ORDER,
  type IContractResponse
} from '../../types'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const contractsHeader: ContentHeader = commonHeaders.financial.contracts

const STATUS_PILLS: FilterPillOption[] = CONTRACT_STATUS_ORDER.map(
  (status, index) => ({
    label: CONTRACT_STATUS_LABEL[status],
    attribute: 'status',
    operator: 'eq',
    value: index
  })
)

const PAYMENT_STATUS_PILLS: FilterPillOption[] =
  CONTRACT_PAYMENT_STATUS_ORDER.map((status, index) => ({
    label: CONTRACT_PAYMENT_STATUS_LABEL[status],
    attribute: 'paymentStatus',
    operator: 'eq',
    value: index
  }))

const ContractsList = () => {
  const { activeFilters } = useListingFilters()
  const { theme } = useTheme()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const getRowAccentColor = (row: Row<IContractResponse>) => {
    const { status, paymentStatus } = row.original
    if (
      paymentStatus === 'Late' ||
      status === 'Expired' ||
      status === 'WaitingAck'
    ) {
      return theme.text.error
    }
    if (
      status === 'WaitingPriceAdjustment' ||
      status === 'ExpiresSoon' ||
      status === 'AdjustmentSoon'
    ) {
      return theme.text.warning
    }
    return undefined
  }

  const {
    contractsData,
    contractsInfo,
    getContracts,
    loadingContracts,
    refreshingContracts
  } = useGetContractsService(activeFilters)
  const fetchingContracts = loadingContracts || refreshingContracts

  const data = useMemo(
    () => ({ list: contractsData || [], info: contractsInfo }),
    [contractsData, contractsInfo]
  )

  const columns = useMemo<ColumnDef<IContractResponse, any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  return (
    <ContentWrapper contentHeader={contractsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getContracts()}
            refreshing={fetchingContracts}
            filters={PageTitles.FINANCIAL_CONTRACTS}
          />
          <AddItemButton
            onClick={() => navigate('add', { state: { from: origin } })}
            permission={['backoffice']}
          />
        </div>

        <div className="flex w-full items-end justify-between gap-2">
          <div className="flex flex-col gap-2">
            <FilterPills
              allLabel="Todas as situações"
              options={PAYMENT_STATUS_PILLS}
            />
            <FilterPills allLabel="Todos os status" options={STATUS_PILLS} />
          </div>
          <RefreshButton
            onClick={() => getContracts()}
            loading={fetchingContracts}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingContracts}
          paginated
          paginationInfo={data?.info}
          getRowAccentColor={getRowAccentColor}
          renderRowAction={(row) => (
            <ContractsContextMenu data={row.original} refetch={getContracts} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ContractsList }
