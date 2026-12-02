import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataViewerComponent,
  RefreshButton,
  Search
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import type { ContentHeader } from '@/types/common'
import type { ILegacyEventsResponse } from '../../types'
import { useServicesGetLegacyEvents } from '../services'
import { eventsColumns, EventsContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'

const eventsHeader: ContentHeader = commonHeaders.legacy.events

const EventsList = () => {
  const { activeFilters } = useListingFilters()

  const {
    eventsData,
    eventsInfo,
    getLegacyEvents,
    loadingEvents,
    refreshingEvents
  } = useServicesGetLegacyEvents(activeFilters)
  const fetchingEvents = loadingEvents || refreshingEvents

  return (
    <ContentWrapper contentHeader={eventsHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getLegacyEvents()}
            refreshing={fetchingEvents}
            filters={PageTitles.EVENTS_LEGACY}
          />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getLegacyEvents()}
            loading={fetchingEvents}
            desktopOnly
          />
        </div>
        <DataViewerComponent<ILegacyEventsResponse>
          fields={eventsColumns}
          data={eventsData ?? []}
          getRowKey={(event) => event.id}
          loading={fetchingEvents}
          paginationInfo={eventsInfo}
          minWidth={960}
          renderRowAction={(event) => <EventsContextMenu data={event} />}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { EventsList }
