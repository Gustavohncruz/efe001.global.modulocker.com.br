import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { DeviceDropRow } from '@/pages/dashboard/types'
import { formatDateTime } from '../helpers'

export const dropColumns = (
  theme: Theme,
  limiteInstavel: number
): DataTableColumn<DeviceDropRow>[] => [
  {
    id: 'serial',
    header: 'Modulocker',
    width: 300,
    cell: (row) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="font-mono text-sm font-semibold">
          {row.serialNumber}
        </span>
        {row.description && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {row.description}
          </span>
        )}
      </div>
    )
  },
  {
    id: 'quedas',
    header: 'Quedas',
    width: 140,
    align: 'right',
    cell: (row) => (
      <StatusBadge tone={row.quedas >= limiteInstavel ? 'error' : 'warning'}>
        {row.quedas.toLocaleString('pt-BR')}
      </StatusBadge>
    )
  },
  {
    id: 'ultima',
    header: 'Última queda',
    width: 200,
    cell: (row) => (
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {formatDateTime(row.ultimaQueda)}
      </span>
    )
  }
]
