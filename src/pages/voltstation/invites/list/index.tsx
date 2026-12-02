/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CustomTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetVoltsInvites } from '../services'
import { customColumns, InvitesContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'

const invitesHeader: ContentHeader = commonHeaders.voltstation.invites

const InvitesList = () => {
  const { activeFilters } = useListingFilters()

  const {
    invitesData,
    invitesInfo,
    getVoltsInvites,
    loadingInvites,
    refreshingInvites
  } = useServicesGetVoltsInvites(activeFilters)
  const fetchingInvites = loadingInvites || refreshingInvites

  const data = useMemo(
    () => ({
      list: invitesData || [],
      info: invitesInfo
    }),
    [invitesData, invitesInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )

  return (
    <ContentWrapper contentHeader={invitesHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getVoltsInvites()}
            refreshing={fetchingInvites}
            filters={PageTitles.VOLTS_INVITES}
          />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getVoltsInvites()}
            loading={fetchingInvites}
            desktopOnly
          />
        </div>
        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingInvites}
          paginated={true}
          paginationInfo={data?.info}
          renderRowAction={({ original }) => (
            <InvitesContextMenu data={original} refetch={getVoltsInvites} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { InvitesList }
