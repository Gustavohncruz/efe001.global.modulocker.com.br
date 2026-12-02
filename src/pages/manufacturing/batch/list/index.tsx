import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  DataTable,
  RefreshButton,
  Search
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { useServicesGetBatches } from '../services'
import { batchColumns, BatchContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const batchesHeader: ContentHeader = commonHeaders.manufacturing.batch

const BatchList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()

  const { batchesData, batchesInfo, getBatches, isLoading, isValidating } =
    useServicesGetBatches(activeFilters)
  const fetching = isLoading || isValidating

  const columns = useMemo(() => batchColumns(theme), [theme])

  return (
    <ContentWrapper contentHeader={batchesHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getBatches()}
            refreshing={fetching}
            filters={PageTitles.MANUFACTURING_BATCH}
          />
          <AddItemButton
            label="Novo lote +"
            permission={['backoffice']}
            onClick={() =>
              navigate('/fabricacao/lotes/add', { state: { from: origin } })
            }
          />
        </div>
        <div className="flex w-full items-center justify-end">
          <RefreshButton
            onClick={() => getBatches()}
            loading={fetching}
            desktopOnly
          />
        </div>
        <DataTable
          columns={columns}
          data={batchesData ?? []}
          getRowKey={(batch) => batch.id}
          loading={fetching}
          minWidth={900}
          paginated
          paginationInfo={batchesInfo}
          onRowClick={(batch) =>
            navigate(`/fabricacao/lotes/${batch.id}`, { state: { from: origin } })
          }
          renderRowAction={(batch) => <BatchContextMenu data={batch} />}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { BatchList }
