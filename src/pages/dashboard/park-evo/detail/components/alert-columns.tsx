import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { DeviceAlert } from '../../helpers'

export const alertColumns: DataTableColumn<DeviceAlert>[] = [
  {
    id: 'tone',
    header: 'Gravidade',
    cell: (row) => (
      <StatusBadge tone={row.tone === 'critico' ? 'error' : 'warning'} dot>
        {row.tone === 'critico' ? 'Crítico' : 'Atenção'}
      </StatusBadge>
    )
  },
  { id: 'titulo', header: 'Alarme', cell: (row) => row.titulo },
  {
    id: 'detalhe',
    header: 'Detalhe',
    cell: (row) => <span className="whitespace-normal">{row.detalhe}</span>
  }
]
