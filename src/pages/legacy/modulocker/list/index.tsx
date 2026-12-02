/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search,
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import type { ContentHeader } from '@/types/common'
import { useServicesGetLegacyModulocker } from '../services'
import type { ColumnDef } from '@tanstack/react-table'
import { customColumns } from '../components/custom-columns'
import { ModulockerContextMenu, ModalAddModulocker } from '../components'
import { commonHeaders } from '@/helpers/headers'

const modulockerHeader: ContentHeader = commonHeaders.legacy.modulocker

const ModulockerList = () => {
  const [modalAdd, setModalAdd] = useState(false)

  const { activeFilters } = useListingFilters()

  const {
    modulockerData,
    modulockerInfo,
    getLegacyModulocker,
    loadingModulocker,
    refreshingModulocker,
  } = useServicesGetLegacyModulocker(activeFilters)
  const fetchingModulocker = loadingModulocker || refreshingModulocker

  const data = useMemo(
    () => ({
      list: modulockerData || [],
      info: modulockerInfo,
    }),
    [modulockerData, modulockerInfo],
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data],
  )

  const handleAddModulocker = () => {
    setModalAdd(false)
    getLegacyModulocker()
  }

  return (
    <>
      <ContentWrapper contentHeader={modulockerHeader}>
        <PageContent>
          <div className="flex justify-between items-start gap-2">
            <Search
              onRefresh={() => getLegacyModulocker()}
              refreshing={fetchingModulocker}
              filters={PageTitles.MODULOCKER_LEGACY}
            />
            <AddItemButton onClick={() => setModalAdd(true)} />
          </div>
          <div className="flex justify-end items-center w-full">
            <RefreshButton
              onClick={() => getLegacyModulocker()}
              loading={fetchingModulocker}
              desktopOnly
            />
          </div>
          <CustomTable
            columns={columns}
            data={data?.list ?? []}
            loading={fetchingModulocker}
            paginated={true}
            paginationInfo={data?.info}
            renderRowAction={(row) => (
              <ModulockerContextMenu
                data={row.original}
                refetch={getLegacyModulocker}
              />
            )}
          />
        </PageContent>
      </ContentWrapper>

      <ModalAddModulocker
        open={modalAdd}
        onClose={() => setModalAdd(false)}
        onConfirm={handleAddModulocker}
      />
    </>
  )
}

export { ModulockerList }
