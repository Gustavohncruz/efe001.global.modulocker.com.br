import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IDeliveryUnit } from '../../../types'

export const unitsColumns = (
  theme: Theme,
  successorLabel: (unit: IDeliveryUnit) => string | null
): DataTableColumn<IDeliveryUnit>[] => [
  { id: 'reference', header: 'Referência', width: 120, cellClassName: 'font-mono', cell: (unit) => unit.reference },
  { id: 'path', header: 'Caminho', width: 220, cell: (unit) => unit.path },
  {
    id: 'state',
    header: 'Situação',
    width: 220,
    cell: (unit) => (
      <div className="flex flex-col gap-1">
        <StatusBadge tone={unit.state === 'active' ? 'success' : 'warning'} dot>
          {unit.state === 'active' ? 'Ativa' : 'Inativa'}
        </StatusBadge>
        {successorLabel(unit) && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            sucedida por {successorLabel(unit)}
          </span>
        )}
      </div>
    )
  },
  { id: 'reason', header: 'Motivo', width: 200, cell: (unit) => unit.lastEvent?.reason ?? '-' },
  { id: 'changedBy', header: 'Responsável', width: 160, cell: (unit) => unit.lastEvent?.changedBy ?? '-' },
  {
    id: 'at',
    header: 'Data',
    width: 150,
    cell: (unit) => (unit.lastEvent ? dayjs(unit.lastEvent.at).format('DD/MM/YYYY HH:mm') : '-')
  }
]
