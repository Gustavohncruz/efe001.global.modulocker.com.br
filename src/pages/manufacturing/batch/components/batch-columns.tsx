import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IManufacturingBatch } from '../../types'
import { BoardTypeBadge } from './board-type-badge'

export const batchColumns = (
  theme: Theme
): DataTableColumn<IManufacturingBatch>[] => [
  {
    id: 'boardType',
    header: 'Tipo de placa',
    width: 200,
    cell: (batch) => <BoardTypeBadge boardType={batch.boardType} />
  },
  {
    id: 'operator',
    header: 'Operador',
    cell: (batch) => (
      <span className="whitespace-nowrap">{batch.operator || '—'}</span>
    )
  },
  {
    id: 'pcbModel',
    header: 'Modelo PCB',
    width: 160,
    cell: (batch) => batch.pcbModel || '—'
  },
  {
    id: 'plannedQty',
    header: 'Planejado',
    width: 120,
    cell: (batch) => String(batch.plannedQty ?? 0)
  },
  {
    id: 'createdAt',
    header: 'Criado em',
    width: 170,
    cell: (batch) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {batch.createdAt
          ? dayjs(batch.createdAt).format('DD/MM/YYYY HH:mm')
          : '—'}
      </span>
    )
  }
]
