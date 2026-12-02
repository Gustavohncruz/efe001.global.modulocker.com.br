/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { PageTitles } from '@/services/filters'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { customColumns, MlswContextMenu } from '../components'
import { useServicesSearchMlsw } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const modulockersHeader: ContentHeader = commonHeaders.mlsw.modulockers

const MlswModulockersList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()

  const { activeFilters, filtersFetched } = useListingFilters()

  const { mlswData, mlswInfo, searchMlsw, loadingMlsw, refreshingMlsw } =
    useServicesSearchMlsw(activeFilters)
  const fetchingMlsw = loadingMlsw || refreshingMlsw

  useDebouncedSearch(searchMlsw, [activeFilters, filtersFetched])

  const data = useMemo(
    () => ({ list: mlswData || [], info: mlswInfo }),
    [mlswData, mlswInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns(theme) : []),
    [data, theme]
  )

  return (
    <ContentWrapper contentHeader={modulockersHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchMlsw()}
            refreshing={fetchingMlsw}
            filters={PageTitles.MLSW_MODULOCKERS}
          />

          <AddItemButton
            label="Adicionar"
            onClick={() => navigate('add', { state: { from: origin } })}
          />
        </div>

        <div className="flex w-full items-center justify-end">
          <RefreshButton
            onClick={() => searchMlsw()}
            loading={fetchingMlsw}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingMlsw}
          paginated={true}
          paginationInfo={data?.info}
          renderRowAction={({ original }) => (
            <MlswContextMenu data={original} refetch={searchMlsw} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { MlswModulockersList }
