import type { FC } from 'react'
import { RefreshButton } from '@/components/common'
import { SectionCard } from '@/pages/dashboard/components'
import { useEventsSearch } from '../../hooks/use-events-search'
import { EventsList } from '../events-panel'
import type { DeviceTabProps } from './types'

const EventsTab: FC<DeviceTabProps> = ({ data }) => {
  const search = useEventsSearch({
    serialNumber: data.serialNumber,
    from: data.de,
    to: data.ate
  })

  return (
    <SectionCard
      title="Eventos do período"
      badge={`últimos ${data.dias} dias`}
      actions={
        <RefreshButton
          text="Atualizar eventos"
          onClick={search.refresh}
          loading={search.loadingEvents || search.refreshingEvents}
        />
      }
    >
      <div className="col-span-full min-w-0">
        <EventsList search={search} />
      </div>
    </SectionCard>
  )
}

export { EventsTab }
