/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CustomTable, RefreshButton, Search } from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import { useServicesGetVoltsEvents } from '../services'
import { customColumns, EventsContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'

const eventsHeader: ContentHeader = commonHeaders.voltstation.events

const EventsList = () => {
  const { activeFilters } = useListingFilters()

  const {
    eventsData,
    eventsInfo,
    getVoltsEvents,
    loadingEvents,
    refreshingEvents
  } = useServicesGetVoltsEvents(activeFilters)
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
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getVoltsEvents()}
            refreshing={fetchingEvents}
            filters={PageTitles.VOLTS_EVENTS}
          />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getVoltsEvents()}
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
