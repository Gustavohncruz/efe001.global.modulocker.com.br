import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DataTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { useServicesGetDevices } from '../services'
import { deviceColumns, DeviceContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const devicesHeader: ContentHeader = commonHeaders.manufacturing.devices

const DevicesList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()

  const { devicesData, devicesInfo, getDevices, isLoading, isValidating } =
    useServicesGetDevices(activeFilters)
  const fetching = isLoading || isValidating

  const columns = useMemo(() => deviceColumns(theme), [theme])

  return (
    <ContentWrapper contentHeader={devicesHeader}>
      <PageContent>
        <div className="flex items-start justify-between mb-3.5 gap-2">
          <Search
            onRefresh={() => getDevices()}
            refreshing={fetching}
            filters={PageTitles.MANUFACTURING_DEVICES}
          />
          <RefreshButton
            onClick={() => getDevices()}
            loading={fetching}
            desktopOnly
          />
        </div>
        <DataTable
          columns={columns}
          data={devicesData ?? []}
          getRowKey={(device) => device.id}
          loading={fetching}
          minWidth={1100}
          paginated
          paginationInfo={devicesInfo}
          onRowClick={(device) =>
            navigate(`/fabricacao/dispositivos/${device.id}`, {
              state: { from: origin }
            })
          }
          renderRowAction={(device) => <DeviceContextMenu data={device} />}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { DevicesList }
