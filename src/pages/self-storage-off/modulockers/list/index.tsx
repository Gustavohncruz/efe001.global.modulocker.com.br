/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CustomTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetGvOffModulockers } from '../services'
import { customColumns, ModulockersContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'

const modulockersHeader: ContentHeader = commonHeaders.selfStorageOff.modulockers

const ModulockersList = () => {
  const { activeFilters } = useListingFilters()

  const {
    modulockersData,
    modulockersInfo,
    getGvOffModulockers,
    loadingModulockers,
    refreshingModulockers
  } = useServicesGetGvOffModulockers(activeFilters)
  const fetchingModulockers = loadingModulockers || refreshingModulockers

  const data = useMemo(
    () => ({
      list: modulockersData || [],
      info: modulockersInfo
    }),
    [modulockersData, modulockersInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )


  return (
    <ContentWrapper contentHeader={modulockersHeader}>
      <PageContent>
        <div className="flex justify-between items-start mb-3.5 gap-2">
          <Search
            onRefresh={() => getGvOffModulockers()}
            refreshing={fetchingModulockers}
            filters={PageTitles.GV_OFF_MODULOCKERS}
          />
          <RefreshButton
            onClick={() => getGvOffModulockers()}
            loading={fetchingModulockers}
            desktopOnly
          />
        </div>
        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingModulockers}
          paginated={true}
          paginationInfo={data?.info}
          renderRowAction={({ original }) => (
            <ModulockersContextMenu data={original} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ModulockersList }
