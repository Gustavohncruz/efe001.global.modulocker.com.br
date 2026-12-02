import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { DeviceRebootRow } from '@/pages/dashboard/types'

export const rebootColumns = (
  theme: Theme
): DataTableColumn<DeviceRebootRow>[] => [
  {
    id: 'serial',
    header: 'Modulocker',
    width: 150,
    cell: (row) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="font-mono text-sm font-semibold">
          {row.serialNumber}
        </span>
        {row.descricaoModulocker && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {row.descricaoModulocker}
          </span>
        )}
      </div>
    )
  },
  {
    id: 'condominio',
    header: 'Condomínio',
    width: 250,
    cell: (row) => <span className="text-sm">{row.condominio ?? '-'}</span>
  },
  {
    id: 'descricaoModulocker',
    header: 'Modulocker',
    width: 150,
    cell: (row) => (
      <span className="text-sm">{row.descricaoModulocker ?? '-'}</span>
    )
  },
  {
    id: 'total',
    header: 'Reinícios',
    width: 130,
    align: 'right',
    cell: (row) => (
      <span className="text-sm font-semibold tabular-nums">
        {row.total.toLocaleString('pt-BR')}
      </span>
    )
  },
  {
    id: 'inesperados',
    header: 'Inesperados',
    width: 150,
    align: 'right',
    cell: (row) => (
      <StatusBadge tone={row.inesperados > 0 ? 'warning' : 'success'}>
        {row.inesperados.toLocaleString('pt-BR')}
      </StatusBadge>
    )
  }
]
