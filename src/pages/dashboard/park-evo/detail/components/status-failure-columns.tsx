import type { DataTableColumn } from '@/components/common'
import type { ParkDeviceDetail } from '@/pages/dashboard/types'
import { formatDateTime } from '../../helpers'

export type StatusFailure = ParkDeviceDetail['ultimosErros'][number]

export const statusFailureColumns: DataTableColumn<StatusFailure>[] = [
  {
    id: 'occurredAt',
    header: 'Quando',
    cell: (row) => formatDateTime(row.occurredAt)
  },
  {
    id: 'error',
    header: 'Erro',
    cell: (row) => (
      <span className="whitespace-normal">{row.error ?? '-'}</span>
    )
  }
]
