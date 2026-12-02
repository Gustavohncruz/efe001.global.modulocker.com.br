/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { CustomTable, RefreshButton, Search } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import type { ColumnDef } from '@tanstack/react-table'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { useGetLocationsService } from '../services'
import { customColumns } from '../components'
import { commonHeaders } from '@/helpers/headers'

const locationsHeader: ContentHeader = commonHeaders.selfStorage.locations

const LocationsList = () => {
  const { activeFilters } = useListingFilters()

  const {
    locationsData,
    locationsInfo,
    refetchLocations,
    loadingLocations,
    refreshingLocations
  } = useGetLocationsService(activeFilters, { enabled: true })
  const fetchingLocations = loadingLocations || refreshingLocations

  const data = useMemo(
    () => ({ list: locationsData ?? [], info: locationsInfo }),
    [locationsData, locationsInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data.list.length ? customColumns() : []),
    [data.list]
  )

  return (
    <ContentWrapper contentHeader={locationsHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => refetchLocations()}
            refreshing={fetchingLocations}
            filters={PageTitles.GV_TRANSACTIONS}
          />
        </div>

        <div className="flex justify-end w-full">
          <RefreshButton
            onClick={() => refetchLocations()}
            loading={fetchingLocations}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data.list}
          loading={fetchingLocations}
          paginated
          paginationInfo={data.info}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { LocationsList }
