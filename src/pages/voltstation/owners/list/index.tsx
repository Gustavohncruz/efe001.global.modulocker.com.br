import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AddItemButton,
  CardList,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import type { IVoltsOwnersResponse } from '../../types'
import { useServicesGetVoltsOwners } from '../services'
import { OwnerCard } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const ownersHeader: ContentHeader = commonHeaders.voltstation.owners

const OwnersList = () => {
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const {
    ownersData,
    ownersInfo,
    getVoltsOwners,
    loadingOwners,
    refreshingOwners
  } = useServicesGetVoltsOwners(activeFilters)
  const fetchingOwners = loadingOwners || refreshingOwners

  const data = useMemo(
    () => ({
      list: ownersData || [],
      info: ownersInfo
    }),
    [ownersData, ownersInfo]
  )

  return (
    <ContentWrapper contentHeader={ownersHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getVoltsOwners()}
            refreshing={fetchingOwners}
            filters={PageTitles.VOLTS_OWNERS}
          />
          <AddItemButton
            label="+ Convidar"
            onClick={() => navigate('invite', { state: { from: origin } })}
            permission={['backoffice']}
          />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getVoltsOwners()}
            loading={fetchingOwners}
            desktopOnly
          />
        </div>
        <CardList<IVoltsOwnersResponse>
          skeletonCount={Number(activeFilters.limit) || undefined}
          data={data.list}
          loading={fetchingOwners}
          paginationInfo={data.info}
          renderCard={(owner) => (
            <OwnerCard data={owner} refetch={getVoltsOwners} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { OwnersList }
