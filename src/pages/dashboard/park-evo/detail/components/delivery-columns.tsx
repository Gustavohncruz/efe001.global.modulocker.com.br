import type { DataTableColumn } from '@/components/common'
import type { ITransactionsResponse } from '@/pages/condominiums/types'
import { Status } from '@/pages/condominiums/transactions/components'
import { resolveTransactionStatus } from '@/pages/condominiums/transactions/helpers'
import { fixNameCase } from '@/utils'
import { formatDateTime } from '../../helpers'

export const deliveryColumns: DataTableColumn<ITransactionsResponse>[] = [
  {
    id: 'createdAt',
    header: 'Criada em',
    cell: (row) => (
      <span className="tabular-nums">{formatDateTime(row.createdAt)}</span>
    )
  },
  { id: 'code', header: 'Código', cell: (row) => row.code || '-' },
  {
    id: 'unit',
    header: 'Unidade',
    cell: (row) => (row.unit?.length ? row.unit.join(', ') : '-')
  },
  {
    id: 'resident',
    header: 'Destinatário',
    cell: (row) =>
      row.residents?.[0]?.name ? fixNameCase(row.residents[0].name) : '-'
  },
  {
    id: 'box',
    header: 'Box',
    cell: (row) => `${row.tag ?? '-'} · ${row.size ?? '-'}`
  },
  {
    id: 'status',
    header: 'Situação',
    cell: (row) => (
      <Status
        status={
          resolveTransactionStatus(row.transactionState, row.fsmState).status
        }
      />
    )
  }
]
