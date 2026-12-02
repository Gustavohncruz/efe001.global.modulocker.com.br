import { createTableColumns } from '@/helpers/createTbColumns'
import type { ITransactionsResponse } from '../../types'
import { TransactionRow } from './transaction-row'

const customColumns = () =>
  createTableColumns<ITransactionsResponse>([
    {
      id: 'row',
      cell: ({ row }) => <TransactionRow transaction={row.original} />
    }
  ])

export { customColumns }
