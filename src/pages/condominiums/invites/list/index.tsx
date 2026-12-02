/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { CustomTable, RefreshButton, Search } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { useGetInvitesService } from '../services'
import { customColumns, InvitesContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'

const invitesHeader: ContentHeader = commonHeaders.condominiums.invites

const InvitesList = () => {
  const { activeFilters } = useListingFilters()

  const {
    invitesData,
    invitesInfo,
    getInvites,
    loadingInvites,
    refreshingInvites
  } = useGetInvitesService(activeFilters)
  const fetchingInvites = loadingInvites || refreshingInvites

  const data = useMemo(
    () => ({ list: invitesData || [], info: invitesInfo }),
    [invitesData, invitesInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data.list.length ? customColumns() : []),
    [data.list]
  )

  return (
    <ContentWrapper contentHeader={invitesHeader}>
      <PageContent>
        <div className="mb-3.5 flex items-end justify-between gap-2">
          <Search
            onRefresh={() => getInvites()}
            refreshing={fetchingInvites}
            filters={PageTitles.CONDO_INVITES}
          />
          <RefreshButton
            onClick={() => getInvites()}
            loading={fetchingInvites}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data.list}
          loading={fetchingInvites}
          paginated
          paginationInfo={data.info}
          renderRowAction={(row) => (
            <InvitesContextMenu data={row.original} refetch={getInvites} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { InvitesList }
