import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataViewerComponent,
  FilterTextField,
  RefreshButton
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ILegacyMaintenanceListItem } from '../../types'
import {
  MaintenanceContextMenu,
  maintenanceColumns,
  maintenanceTitle
} from '../components'
import { useOpenMaintenance } from '../helpers'
import { useServicesGetMaintenanceModulockers } from '../services'

const MaintenanceList = () => {
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()
  const open = useOpenMaintenance()

  const {
    modulockersData,
    modulockersInfo,
    getModulockers,
    loadingModulockers,
    refreshingModulockers
  } = useServicesGetMaintenanceModulockers(activeFilters)
  const fetchingModulockers = loadingModulockers || refreshingModulockers

  return (
    <ContentWrapper contentHeader={commonHeaders.legacy.maintenance}>
      <PageContent>
        <div className="flex items-center justify-between gap-2">
          <FilterTextField
            attribute="search"
            operator="like"
            placeholder="Buscar modulocker..."
            className="w-full md:max-w-[360px]"
          />
          <RefreshButton
            onClick={() => getModulockers()}
            loading={fetchingModulockers}
          />
        </div>
        <DataViewerComponent<ILegacyMaintenanceListItem>
          fields={maintenanceColumns}
          data={modulockersData ?? []}
          getRowKey={(row) => row.id}
          loading={fetchingModulockers}
          paginationInfo={modulockersInfo}
          cardHeader={(row) => ({
            title: maintenanceTitle(row),
            subtitle: row.site
          })}
          onRowClick={open}
          getRowAccentColor={(row) =>
            row.managementNodejs ? theme.text.error : undefined
          }
          renderRowAction={(row) => <MaintenanceContextMenu data={row} />}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { MaintenanceList }
