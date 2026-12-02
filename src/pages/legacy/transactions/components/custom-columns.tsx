import { createTableColumns } from '@/helpers/createTbColumns'
import type { ILegacyTransactionsResponse } from '../../types'
import { TransactionRow } from './transaction-row'

const customColumns = () =>
  createTableColumns<ILegacyTransactionsResponse>([
    {
      id: 'row',
      cell: ({ row }) => <TransactionRow transaction={row.original} />
    }
  ])

export { customColumns }
