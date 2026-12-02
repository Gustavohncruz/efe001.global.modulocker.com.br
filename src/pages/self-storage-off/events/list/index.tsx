/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CustomTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetGvOffEvents } from '../services'
import { customColumns, EventsContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'

const eventsHeader: ContentHeader = commonHeaders.selfStorageOff.events

const EventsList = () => {
  const { activeFilters } = useListingFilters()

  const {
    eventsData,
    eventsInfo,
    getGvOffEvents,
    loadingEvents,
    refreshingEvents
  } = useServicesGetGvOffEvents(activeFilters)
  const fetchingEvents = loadingEvents || refreshingEvents

  const data = useMemo(
    () => ({
      list: eventsData || [],
      info: eventsInfo
    }),
    [eventsData, eventsInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )


  return (
    <ContentWrapper contentHeader={eventsHeader}>
      <PageContent>
        <div className="flex justify-between items-start mb-3.5 gap-2">
          <Search
            onRefresh={() => getGvOffEvents()}
            refreshing={fetchingEvents}
            filters={PageTitles.GV_OFF_EVENTS}
          />
          <RefreshButton
            onClick={() => getGvOffEvents()}
            loading={fetchingEvents}
            desktopOnly
          />
        </div>
        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingEvents}
          paginated={true}
          paginationInfo={data?.info}
          renderRowAction={({ original }) => (
            <EventsContextMenu data={original} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { EventsList }
