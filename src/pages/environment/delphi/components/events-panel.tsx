import { useMemo, useState, type FC } from 'react'
import { DataTable, Segmented } from '@/components/common'
import type { DelphiWindow } from '@/pages/environment/types'
import { useTheme } from '@/theme'
import { categoryLabel } from '../helpers'
import { useServicesGetDelphiEvents } from '../services'
import { eventColumns } from './event-columns'

const ALL = 'todos'

interface EventsPanelProps {
  hostId: string
  timeWindow: DelphiWindow
  serviceName?: string
}

const EventsPanel: FC<EventsPanelProps> = ({
  hostId,
  timeWindow,
  serviceName
}) => {
  const { theme } = useTheme()
  const [category, setCategory] = useState<string>(ALL)
  const { events, loadingEvents } = useServicesGetDelphiEvents(hostId, {
    window: timeWindow,
    serviceName,
    category: category === ALL ? undefined : category
  })

  const columns = useMemo(() => eventColumns(theme), [theme])

  const options = useMemo(
    () => [
      { value: ALL, label: 'Todos' },
      ...(events?.counts ?? [])
        .filter((c) => c.category !== 'estado')
        .sort((a, b) => b.count - a.count)
        .map((c) => ({
          value: c.category,
          label: `${categoryLabel(c.category)} ${c.count}`
        }))
    ],
    [events?.counts]
  )

  return (
    <div className="flex flex-col gap-3 text-left">
      <Segmented
        value={category}
        options={options}
        onChange={setCategory}
        variant="pills"
      />
      <DataTable
        data={events?.events ?? []}
        columns={columns}
        loading={loadingEvents}
        paginated={false}
        minWidth={900}
        maxBodyHeight={420}
        getRowKey={(event) => event.id}
        emptyMessage="Nenhum evento na janela."
      />
    </div>
  )
}

export { EventsPanel }
