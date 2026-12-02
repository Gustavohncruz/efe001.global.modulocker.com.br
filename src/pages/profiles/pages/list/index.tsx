/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import type { ContentHeader } from '@/types/common'
import { customColumns, ModalPageData, PagesContextMenu } from '../components'
import { useGetPagesService } from '../services'
import { commonHeaders } from '@/helpers/headers'

const pagesHeader: ContentHeader = commonHeaders.profiles.pages

const PagesList = () => {
  const [modalPageData, setModalPageData] = useState(false)

  const { activeFilters } = useListingFilters()

  const { pagesData, getPages, pagesLoading, refreshingPages } =
    useGetPagesService({
      ...activeFilters
    })
  const fetchingPages = pagesLoading || refreshingPages

  const data = useMemo(
    () => ({
      list: pagesData?.data ?? [],
      info: pagesData?.info ?? {}
    }),
    [pagesData]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  const handleConfirmPage = () => {
    setModalPageData(false)
    getPages()
  }

  return (
    <>
      <ContentWrapper contentHeader={pagesHeader}>
        <PageContent>
          <div className="flex justify-between items-start gap-2">
            <Search
              onRefresh={() => getPages()}
              refreshing={fetchingPages}
              filters={PageTitles.PAGES}
              filterMode="text"
              orderbyMode="text"
            />
            <AddItemButton onClick={() => setModalPageData(true)} />
          </div>
          <div className="flex justify-end items-center w-full">
            <RefreshButton
              onClick={() => getPages()}
              loading={fetchingPages}
              desktopOnly
            />
          </div>
          <CustomTable
            columns={columns}
            data={data?.list ?? []}
            loading={fetchingPages}
            paginated={true}
            paginationInfo={data?.info ?? {}}
            renderRowAction={(row) => (
              <PagesContextMenu data={row.original} refetch={getPages} />
            )}
          />
        </PageContent>
      </ContentWrapper>
      <ModalPageData
        open={modalPageData}
        onClose={() => setModalPageData(false)}
        onConfirm={handleConfirmPage}
      />
    </>
  )
}

export { PagesList }
