import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { formatCurrency } from '@/utils'
import type { BillingPeriodDetail } from '../types'

const colProps = 'col-span-6 md:col-span-2'

const customColumns = () =>
  createTableColumns<BillingPeriodDetail>([
    {
      id: 'row',
      cell: ({ row }) => {
        const item = row.original
        const label =
          item.label ||
          (item.startDate ? dayjs(item.startDate).format('DD/MM/YY') : '-')

        return (
          <div className="grid grid-cols-12 gap-3">
            <TdItem attribute="Período" value={label} colProps={colProps} />
            <TdItem
              attribute="Qtde. Transações"
              value={item.totalTransactions}
              colProps={colProps}
            />
            <TdItem
              attribute="Pix"
              value={formatCurrency(item.totalPix)}
              colProps={colProps}
            />
            <TdItem
              attribute="Débito"
              value={formatCurrency(item.totalDebit)}
              colProps={colProps}
            />
            <TdItem
              attribute="Crédito"
              value={formatCurrency(item.totalCredit)}
              colProps={colProps}
            />
            <TdItem
              attribute="Total"
              value={formatCurrency(item.totalAmount)}
              colProps={colProps}
            />
          </div>
        )
      },
    },
  ])

export { customColumns }
