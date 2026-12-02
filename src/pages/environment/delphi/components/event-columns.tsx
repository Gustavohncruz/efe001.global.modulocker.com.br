import type { DataTableColumn } from '@/components/common'
import type { DelphiEvent } from '@/pages/environment/types'
import type { Theme } from '@/theme'
import {
  EMPTY,
  EVENT_LEVEL_LABELS,
  categoryLabel,
  formatDateTime,
  isEventError,
  serviceLabel
} from '../helpers'

export const eventColumns = (theme: Theme): DataTableColumn<DelphiEvent>[] => [
  {
    id: 'quando',
    header: 'Quando',
    width: 110,
    cell: (event) => (
      <span
        className="font-mono text-xs"
        style={{ color: theme.text.opacity }}
      >
        {formatDateTime(event.occurredAt)}
      </span>
    )
  },
  {
    id: 'categoria',
    header: 'Categoria',
    width: 190,
    cell: (event) => (
      <div className="flex flex-col text-left">
        <span
          className="text-xs font-semibold"
          style={{
            color: isEventError(event.level)
              ? theme.text.error
              : theme.text.secondary
          }}
        >
          {categoryLabel(event.category)}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {EVENT_LEVEL_LABELS[event.level] ?? event.level}
        </span>
      </div>
    )
  },
  {
    id: 'servico',
    header: 'Serviço · rotina',
    width: 200,
    cell: (event) => (
      <div className="flex flex-col text-left">
        <span className="text-xs">
          {event.serviceName ? serviceLabel(event.serviceName) : EMPTY}
        </span>
        {event.routine && (
          <span
            className="font-mono text-xs"
            style={{ color: theme.text.opacity }}
          >
            {event.routine}
          </span>
        )}
      </div>
    )
  },
  {
    id: 'texto',
    header: 'Texto',
    cell: (event) => (
      <span className="font-mono text-xs break-words">
        {event.text || EMPTY}
      </span>
    )
  }
]
