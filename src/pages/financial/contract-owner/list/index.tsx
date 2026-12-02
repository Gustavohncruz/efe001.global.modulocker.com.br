/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { useGetContractOwnersService } from '../services'
import { ContractOwnerContextMenu, customColumns } from '../components'
import type { IContractOwnerResponse } from '../../types'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const header: ContentHeader = commonHeaders.financial.contractOwner

const ContractOwnersList = () => {
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const {
    contractOwners,
    contractOwnersInfo,
    getContractOwners,
    loadingContractOwners,
    refreshingContractOwners
  } = useGetContractOwnersService(activeFilters)
  const fetchingContractOwners = loadingContractOwners || refreshingContractOwners

  const data = useMemo(
    () => ({ list: contractOwners || [], info: contractOwnersInfo }),
    [contractOwners, contractOwnersInfo]
  )

  const columns = useMemo<ColumnDef<IContractOwnerResponse, any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getContractOwners()}
            refreshing={fetchingContractOwners}
            filters={PageTitles.FINANCIAL_CONTRACT_OWNERS}
          />
          <AddItemButton
            onClick={() => navigate('add', { state: { from: origin } })}
            permission={['backoffice']}
          />
        </div>

        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getContractOwners()}
            loading={fetchingContractOwners}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingContractOwners}
          paginated
          paginationInfo={data?.info}
          renderRowAction={(row) => (
            <ContractOwnerContextMenu
              data={row.original}
              refetch={getContractOwners}
            />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ContractOwnersList }
