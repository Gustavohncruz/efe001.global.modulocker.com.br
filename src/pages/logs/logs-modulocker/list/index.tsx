import { useMemo } from 'react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DataTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetLogsModulocker } from '../services'
import { modulockerColumns } from '../components'
import { commonHeaders } from '@/helpers/headers'

const modulockerHeader: ContentHeader = commonHeaders.logs.modulocker

const ModulockerList = () => {
  const { activeFilters } = useListingFilters()

  const {
    modulockerData,
    modulockerInfo,
    getLogsModulocker,
    isLoading,
    isValidating
  } = useServicesGetLogsModulocker(activeFilters)
  const fetching = isLoading || isValidating

  const columns = useMemo(() => modulockerColumns(), [])

  return (
    <ContentWrapper contentHeader={modulockerHeader}>
      <PageContent>
        <div className="flex justify-between items-start mb-3.5 gap-2">
          <Search
            onRefresh={() => getLogsModulocker()}
            refreshing={fetching}
            filters={PageTitles.LOGS_MODULOCKER}
          />
          <RefreshButton
            onClick={() => getLogsModulocker()}
            loading={fetching}
            desktopOnly
          />
        </div>
        <DataTable
          columns={columns}
          data={modulockerData ?? []}
          getRowKey={(log, index) =>
            `${log.modulocker}-${log.timestamp}-${index}`
          }
          loading={fetching}
          paginated
          paginationInfo={modulockerInfo}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ModulockerList }
