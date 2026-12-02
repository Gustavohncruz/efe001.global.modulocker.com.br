/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef, Row } from '@tanstack/react-table'
import { CustomTable, RefreshButton } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import { useGetPendingLeasesService } from '../services'
import { customColumns } from '../components'
import type { IContractResponse } from '../../types'
import { commonHeaders } from '@/helpers/headers'

const header: ContentHeader = commonHeaders.financial.pendingLeases

const PendingLeasesList = () => {
  const { activeFilters } = useListingFilters()
  const { theme } = useTheme()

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
    pendingLeases,
    pendingLeasesInfo,
    getPendingLeases,
    loadingPendingLeases,
    refreshingPendingLeases
  } = useGetPendingLeasesService(activeFilters)
  const fetchingPendingLeases = loadingPendingLeases || refreshingPendingLeases

  const data = useMemo(
    () => ({ list: pendingLeases || [], info: pendingLeasesInfo }),
    [pendingLeases, pendingLeasesInfo]
  )

  const columns = useMemo<ColumnDef<IContractResponse, any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getPendingLeases()}
            loading={fetchingPendingLeases}
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingPendingLeases}
          paginated
          paginationInfo={data?.info}
          getRowAccentColor={getRowAccentColor}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { PendingLeasesList }
