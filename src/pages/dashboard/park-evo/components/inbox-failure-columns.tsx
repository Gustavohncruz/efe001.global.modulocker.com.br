import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { DeliveryInboxSummaryDevice } from '@/pages/dashboard/types'
import { formatDateTime } from '../helpers'
import { humanizeError } from '../sync/humanize'

export const inboxFailureColumns = (
  theme: Theme
): DataTableColumn<DeliveryInboxSummaryDevice>[] => [
  {
    id: 'serial',
    header: 'Modulocker',
    width: 300,
    cell: (row) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="font-mono text-sm font-semibold">
          {row.serialNumber}
        </span>
        {(row.condominio || row.modulocker) && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {[row.condominio, row.modulocker].filter(Boolean).join(' · ')}
          </span>
        )}
      </div>
    )
  },
  {
    id: 'encomendas',
    header: 'Encomendas',
    width: 120,
    align: 'right',
    cell: (row) => (
      <span className="text-sm">{row.deliveries.toLocaleString('pt-BR')}</span>
    )
  },
  {
    id: 'tentativas',
    header: 'Tentativas',
    width: 140,
    align: 'right',
    cell: (row) => (
      <StatusBadge tone="error">
        {row.attempts.toLocaleString('pt-BR')}
      </StatusBadge>
    )
  },
  {
    id: 'ultima',
    header: 'Última falha',
    width: 200,
    cell: (row) => (
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {formatDateTime(row.lastFailureAt)}
      </span>
    )
  },
  {
    id: 'motivo',
    header: 'Motivo',
    cell: (row) => (
      <span className="text-sm">{humanizeError(row.lastReason) ?? '-'}</span>
    )
  }
]
