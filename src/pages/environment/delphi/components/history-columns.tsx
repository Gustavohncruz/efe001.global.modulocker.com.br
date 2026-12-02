import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { ORIGIN_TONES, formatDateTime, type HistoryRow } from '../helpers'

export const historyColumns = (theme: Theme): DataTableColumn<HistoryRow>[] => [
  {
    id: 'quando',
    header: 'Quando',
    width: 120,
    cell: (row) => (
      <span className="font-mono text-sm">{formatDateTime(row.at)}</span>
    )
  },
  {
    id: 'servico',
    header: 'Serviço',
    width: 200,
    cell: (row) => <span className="text-sm">{row.service}</span>
  },
  {
    id: 'origem',
    header: 'Origem',
    width: 190,
    cell: (row) => (
      <StatusBadge
        tone={ORIGIN_TONES[row.origin]}
        className="whitespace-nowrap normal-case"
      >
        {row.originLabel}
      </StatusBadge>
    )
  },
  {
    id: 'detalhe',
    header: 'Detalhe',
    cell: (row) => (
      <span className="text-[13px]" style={{ color: theme.text.opacity }}>
        {row.detail}
      </span>
    )
  }
]
