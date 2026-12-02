import { useMemo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import {
  OffsetPagination,
  RefreshButton,
  ResultTable
} from '@/components/common'
import { useServicesAtrioEvents } from '../../services'

const EVENTS_PAGE_SIZE = 50

const Events: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const [offset, setOffset] = useState(0)

  const { events, eventsTotal, getEvents, loadingEvents, refreshingEvents } =
    useServicesAtrioEvents({ serialNumber, offset, limit: EVENTS_PAGE_SIZE })

  const fetchingEvents = loadingEvents || refreshingEvents

  const rows = useMemo(
    () =>
      events.map((item) => ({
        Data: dayjs(item.createdAt).format('DD/MM/YYYY HH:mm:ss'),
        Evento: item.event,
        Args: item.args ?? ''
      })),
    [events]
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton onClick={() => getEvents()} loading={fetchingEvents} />
      </div>

      <ResultTable rows={rows} emptyText="Nenhum evento deste equipamento." />

      <OffsetPagination
        offset={offset}
        limit={EVENTS_PAGE_SIZE}
        pageCount={
          offset + EVENTS_PAGE_SIZE < eventsTotal ? EVENTS_PAGE_SIZE : 0
        }
        loading={fetchingEvents}
        onChange={({ offset: next }) => setOffset(next)}
      />
    </div>
  )
}

export { Events }
