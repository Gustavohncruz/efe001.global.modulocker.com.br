import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IWppErrorCodeSlice } from '@/pages/whatsapp/types'
import { errorFamilyLabel } from '@/pages/whatsapp/messages/components/status-maps'

export const wppErrorCodeColumns = (
  theme: Theme
): DataTableColumn<IWppErrorCodeSlice>[] => [
  {
    id: 'code',
    header: 'Código',
    width: 100,
    cell: (row) => (
      <span className="font-mono text-sm font-semibold">{row.code}</span>
    )
  },
  {
    id: 'family',
    header: 'Causa',
    cell: (row) => (
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {errorFamilyLabel(row.family) ?? '-'}
      </span>
    )
  },
  {
    id: 'count',
    header: 'Tentativas',
    width: 110,
    align: 'right',
    cell: (row) => (
      <span className="text-sm font-semibold">
        {row.count.toLocaleString('pt-BR')}
      </span>
    )
  }
]
