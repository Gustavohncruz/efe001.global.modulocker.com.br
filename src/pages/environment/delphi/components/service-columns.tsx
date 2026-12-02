import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { SERVICE_TONE_BADGE, type ServiceRow } from '../helpers'
import { UsageCell } from './usage-cell'

export const serviceColumns = (theme: Theme): DataTableColumn<ServiceRow>[] => [
  {
    id: 'servico',
    header: 'Serviço',
    cell: (row) => (
      <div className="flex min-w-0 flex-col text-left">
        <span className="truncate text-sm font-semibold">{row.label}</span>
        <span
          className="truncate font-mono text-xs"
          style={{ color: theme.text.opacity }}
        >
          {row.name}
        </span>
      </div>
    )
  },
  {
    id: 'estado',
    header: 'Estado',
    width: 140,
    cell: (row) => (
      <StatusBadge tone={SERVICE_TONE_BADGE[row.tone]} dot>
        {row.statusLabel}
      </StatusBadge>
    )
  },
  {
    id: 'http',
    header: 'Porta · HTTP',
    width: 170,
    cell: (row) => (
      <div className="flex flex-col text-left">
        <span className="font-mono text-sm">{row.ports}</span>
        <span
          className="text-xs"
          style={{
            color: row.http.ok === false ? theme.text.error : theme.text.opacity
          }}
        >
          {row.http.text}
        </span>
      </div>
    )
  },
  {
    id: 'uptime',
    header: 'No ar há',
    width: 110,
    cell: (row) => <span className="font-mono text-sm">{row.uptime}</span>
  },
  {
    id: 'memoria',
    header: 'Memória privada',
    width: 160,
    cell: (row) => <UsageCell {...row.memory} />
  },
  {
    id: 'threads',
    header: 'Threads',
    width: 130,
    cell: (row) => <UsageCell {...row.threads} />
  },
  {
    id: 'handles',
    header: 'Handles',
    width: 90,
    cell: (row) => <span className="font-mono text-sm">{row.handles}</span>
  },
  {
    id: 'terminacoes',
    header: 'Terminações 24 h',
    width: 170,
    cell: (row) => (
      <div className="flex flex-col text-left">
        <span
          className="font-mono text-sm font-semibold"
          style={{
            color: row.terminations > 5 ? theme.text.warning : undefined
          }}
        >
          {row.terminations}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {row.terminationsNote}
        </span>
      </div>
    )
  }
]
