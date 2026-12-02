import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataViewerComponent,
  RefreshButton,
  Search
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { commonHeaders } from '@/helpers/headers'
import type { IRouteResponse } from '../../types'
import { routeColumns } from '../components'
import { useServicesGetRoutes } from '../services'

const RoutesList = () => {
  const { activeFilters } = useListingFilters()

  const { routesData, routesInfo, getRoutes, loadingRoutes, refreshingRoutes } =
    useServicesGetRoutes(activeFilters)
  const fetchingRoutes = loadingRoutes || refreshingRoutes

  return (
    <ContentWrapper contentHeader={commonHeaders.profiles.endpoints}>
      <PageContent>
        <Search
          onRefresh={() => getRoutes()}
          refreshing={fetchingRoutes}
          filters={PageTitles.ROUTES}
          orderbyMode="text"
          filterMode="text"
        />
        <div className="flex w-full items-center justify-end">
          <RefreshButton
            onClick={() => getRoutes()}
            loading={fetchingRoutes}
            desktopOnly
          />
        </div>
        <DataViewerComponent<IRouteResponse>
          fields={routeColumns}
          data={routesData}
          getRowKey={(route) => route.id}
          loading={fetchingRoutes}
          paginationInfo={routesInfo}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { RoutesList }
