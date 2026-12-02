import { type FC, memo } from 'react'
import { useTheme } from '@/theme'
import type { IEventsResponse } from '../types'
import { ROW_METRICS } from '../store/events-ui.store'
import { buildEventView } from './event-view'
import { EventActions, SeverityBadge } from './event-shared'

interface RowProps {
  event: IEventsResponse
  onOpen: (event: IEventsResponse) => void
  onCopy: (serial: string) => void
}

/** Ícone da categoria num círculo colorido pela severidade. */
const CategoryIcon: FC<{
  Icon: FC<{ size?: number; style?: React.CSSProperties }>
  accent: string
  bg: string
  box: number
}> = ({ Icon, accent, bg, box }) => (
  <span
    className="flex shrink-0 items-center justify-center rounded-lg"
    style={{ width: box, height: box, backgroundColor: bg, color: accent }}
  >
    <Icon size={Math.round(box * 0.5)} />
  </span>
)

/* -------------------------------- List view ------------------------------- */

const EventListItem: FC<RowProps> = memo(
  ({ event, onOpen, onCopy }) => {
    const { theme } = useTheme()
    const v = buildEventView(event)
    const { rowPadY, iconBox } = ROW_METRICS

    return (
      <button
        type="button"
        onClick={() => onOpen(event)}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 text-left transition-colors"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary,
          borderLeft: `3px solid ${v.sev.accent}`,
          paddingTop: rowPadY,
          paddingBottom: rowPadY
        }}
      >
        <CategoryIcon
          Icon={v.Icon}
          accent={v.sev.accent}
          bg={v.sev.bg}
          box={iconBox}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2">
            <span
              className="truncate text-sm font-semibold"
              style={{ color: theme.text.primary }}
            >
              {v.title}
            </span>
            <SeverityBadge sev={v.sev} />
          </div>
          <span
            className="truncate text-xs"
            style={{ color: theme.text.opacity }}
          >
            {v.summary || v.code} · {v.condo ?? v.serial}
          </span>
        </div>
        <div className="hidden flex-col items-end sm:flex">
          <span className="text-xs" style={{ color: theme.text.primary }}>
            {v.occRel}
          </span>
          <span
            className="font-mono text-[11px]"
            style={{ color: theme.text.opacity }}
          >
            {v.serial}
          </span>
        </div>
        <EventActions
          onCopy={() => onCopy(v.serial)}
          onView={() => onOpen(event)}
        />
      </button>
    )
  }
)
EventListItem.displayName = 'EventListItem'

/* ------------------------------- Table view ------------------------------- */

const TABLE_COLS =
  'minmax(0,2fr) minmax(0,0.9fr) minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.1fr) 72px'

const TABLE_HEADERS = [
  'Evento',
  'Severidade',
  'Modulocker',
  'Condomínio',
  'Ocorrência',
  ''
]

const EventTableRow: FC<RowProps> = memo(
  ({ event, onOpen, onCopy }) => {
    const { theme } = useTheme()
    const v = buildEventView(event)
    const { rowPadY, iconBox } = ROW_METRICS

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(event)}
        className="grid cursor-pointer items-center gap-3 px-4"
        style={{
          gridTemplateColumns: TABLE_COLS,
          paddingTop: rowPadY,
          paddingBottom: rowPadY,
          borderTop: `1px solid ${theme.border.secondary}`
        }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <CategoryIcon
            Icon={v.Icon}
            accent={v.sev.accent}
            bg={v.sev.bg}
            box={iconBox}
          />
          <div className="flex min-w-0 flex-col">
            <span
              className="truncate text-sm font-medium"
              style={{ color: theme.text.primary }}
            >
              {v.title}
            </span>
            <span
              className="truncate font-mono text-[11px]"
              style={{ color: theme.text.opacity }}
            >
              {v.code}
            </span>
          </div>
        </div>
        <div className="min-w-0">
          <SeverityBadge sev={v.sev} />
        </div>
        <span
          className="min-w-0 truncate font-mono text-xs"
          style={{ color: theme.text.primary }}
        >
          {v.serial}
        </span>
        <span
          className="min-w-0 truncate text-xs"
          style={{ color: theme.text.opacity }}
        >
          {v.condo ?? '-'}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs" style={{ color: theme.text.primary }}>
            {v.occStr}
          </span>
          <span className="text-[11px]" style={{ color: theme.text.opacity }}>
            {v.occRel}
          </span>
        </div>
        <EventActions
          onCopy={() => onCopy(v.serial)}
          onView={() => onOpen(event)}
        />
      </div>
    )
  }
)
EventTableRow.displayName = 'EventTableRow'

interface ViewProps {
  events: IEventsResponse[]
  onOpen: (event: IEventsResponse) => void
  onCopy: (serial: string) => void
}

const EventsTable: FC<ViewProps> = ({ events, onOpen, onCopy }) => {
  const { theme } = useTheme()
  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div>
        <div
          className="grid gap-3 px-4 py-2"
          style={{
            gridTemplateColumns: TABLE_COLS,
            backgroundColor: theme.background.primary
          }}
        >
          {TABLE_HEADERS.map((header, i) => (
            <span
              key={i}
              className="truncate text-[11px] font-semibold uppercase"
              style={{ color: theme.text.opacity }}
            >
              {header}
            </span>
          ))}
        </div>
        {events.map((event) => (
          <EventTableRow
            key={event.id}
            event={event}
            onOpen={onOpen}
            onCopy={onCopy}
          />
        ))}
      </div>
    </div>
  )
}

const EventsList: FC<ViewProps> = ({ events, onOpen, onCopy }) => (
  <div className="flex flex-col gap-2.5">
    {events.map((event) => (
      <EventListItem
        key={event.id}
        event={event}
        onOpen={onOpen}
        onCopy={onCopy}
      />
    ))}
  </div>
)

export { EventsTable, EventsList }
