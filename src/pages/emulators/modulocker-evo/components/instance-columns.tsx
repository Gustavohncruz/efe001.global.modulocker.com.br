import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IEmulatorInstance } from '../../types'
import { EmulatorRuntimeBadge } from './runtime-badge'

export const instanceColumns = (
  theme: Theme
): DataTableColumn<IEmulatorInstance>[] => [
  {
    id: 'name',
    header: 'Nome',
    cell: (instance) => <span className="font-semibold">{instance.name}</span>
  },
  {
    id: 'runtime',
    header: 'Estado',
    width: 140,
    cell: (instance) => <EmulatorRuntimeBadge runtime={instance.runtime} />
  },
  {
    id: 'createdByName',
    header: 'Criado por',
    cell: (instance) => instance.createdByName || '—'
  },
  {
    id: 'createdAt',
    header: 'Criado em',
    width: 170,
    cell: (instance) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {instance.createdAt
          ? dayjs(instance.createdAt).format('DD/MM/YYYY HH:mm')
          : '—'}
      </span>
    )
  }
]
