import { useMemo } from 'react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DataTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetLogsHttp } from '../services'
import { httpColumns, ExpandedRowContent } from '../components'
import { commonHeaders } from '@/helpers/headers'

const httpHeader: ContentHeader = commonHeaders.logs.http

const HttpList = () => {
  const { activeFilters } = useListingFilters()

  const { httpData, httpInfo, getLogsHttp, isLoading, isValidating } =
    useServicesGetLogsHttp(activeFilters)
  const fetching = isLoading || isValidating

  const columns = useMemo(() => httpColumns(), [])

  return (
    <ContentWrapper contentHeader={httpHeader}>
      <PageContent>
        <div className="flex justify-between items-start mb-3.5 gap-2">
          <Search
            onRefresh={() => getLogsHttp()}
            refreshing={fetching}
            filters={PageTitles.LOGS_HTTP}
          />
          <RefreshButton
            onClick={() => getLogsHttp()}
            loading={fetching}
            desktopOnly
          />
        </div>

        <DataTable
          columns={columns}
          data={httpData ?? []}
          getRowKey={(log) => log.id}
          loading={fetching}
          minWidth={960}
          paginated
          paginationInfo={httpInfo}
          renderExpanded={(log) => <ExpandedRowContent log={log} />}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { HttpList }
