import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { IconBell } from '@tabler/icons-react'
import { EmptyState, ModalContainer, SkeletonCard } from '@/components/common'
import {
  EventDetailContent,
  EventsTable
} from '@/pages/condominiums/events/components'
import { buildEventView } from '@/pages/condominiums/events/components/event-view'
import type { IEventsResponse } from '@/pages/condominiums/events/types'
import { useTheme } from '@/theme'
import { useEventsSearch, type EventsSearch } from '../hooks/use-events-search'
import { EventTagsFilter } from './event-tags-filter'
import { ServerPager } from './server-pager'

const copiarSerial = (serial: string) => {
  try {
    navigator.clipboard?.writeText(serial)
    toast.success('Serial copiado')
  } catch {
    toast.error('Não foi possível copiar o serial')
  }
}

interface EventsListProps {
  search: EventsSearch
}

const EventsList: FC<EventsListProps> = ({ search }) => {
  const { theme } = useTheme()
  const [aberto, setAberto] = useState<IEventsResponse | null>(null)
  const { events: items, eventsInfo: info, errorEvents: error, tipos } = search
  const loading = search.loadingEvents || search.refreshingEvents

  const conteudo = error ? (
    <EmptyState
      message="Não foi possível carregar os eventos. Tente atualizar."
      icon={<IconBell size={32} />}
    />
  ) : loading && !items.length ? (
    <SkeletonCard mode="table" />
  ) : !items.length ? (
    <EmptyState
      message={
        tipos.length
          ? 'Nenhum evento desses tipos no período'
          : 'Nenhum evento recebido no período'
      }
      icon={<IconBell size={32} />}
    />
  ) : (
    <div
      className="flex flex-col overflow-hidden rounded-[13px] border"
      style={{
        borderColor: theme.border.secondary,
        opacity: loading ? 0.6 : 1
      }}
    >
      <div className="overflow-x-auto">
        <div style={{ minWidth: 720 }}>
          <EventsTable
            events={items}
            onOpen={setAberto}
            onCopy={copiarSerial}
          />
        </div>
      </div>
      <ServerPager
        info={info}
        onOffset={search.onOffset}
        onLimit={search.onLimit}
      />
    </div>
  )

  return (
    <>
      <div className="flex flex-col gap-3">
        <EventTagsFilter selected={tipos} onChange={search.onTipos} />
        {conteudo}
      </div>
      {aberto && (
        <ModalContainer
          open
          size="2xl"
          title={buildEventView(aberto).title}
          onClose={() => setAberto(null)}
        >
          <EventDetailContent event={aberto} onCopy={copiarSerial} />
        </ModalContainer>
      )}
    </>
  )
}

interface EventsPanelProps {
  serialNumber: string
  from?: string
  to?: string
}

const EventsPanel: FC<EventsPanelProps> = (props) => {
  const search = useEventsSearch(props)

  return <EventsList search={search} />
}

export { EventsList, EventsPanel }
