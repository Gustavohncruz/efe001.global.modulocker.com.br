import { useMemo } from 'react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DataTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetLogsAudit } from '../services'
import { auditColumns, ExpandedRowContent } from '../components'
import { commonHeaders } from '@/helpers/headers'

const auditHeader: ContentHeader = commonHeaders.logs.audit

const AuditList = () => {
  const { activeFilters } = useListingFilters()

  const { auditData, auditInfo, getLogsAudit, isLoading, isValidating } =
    useServicesGetLogsAudit(activeFilters)
  const fetching = isLoading || isValidating

  const columns = useMemo(() => auditColumns(), [])

  return (
    <ContentWrapper contentHeader={auditHeader}>
      <PageContent>
        <div className="flex justify-between items-start mb-3.5 gap-2">
          <Search
            onRefresh={() => getLogsAudit()}
            refreshing={fetching}
            filters={PageTitles.LOGS_AUDIT}
          />
          <RefreshButton
            onClick={() => getLogsAudit()}
            loading={fetching}
            desktopOnly
          />
        </div>

        <DataTable
          columns={columns}
          data={auditData ?? []}
          getRowKey={(log) => log.id}
          loading={fetching}
          paginated
          paginationInfo={auditInfo}
          renderExpanded={(log) => <ExpandedRowContent log={log} />}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { AuditList }
