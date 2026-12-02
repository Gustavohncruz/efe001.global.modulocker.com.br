import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { formatCurrency } from '@/utils'
import type { ParkSelfStorageCheckout } from '@/pages/dashboard/types'

/**
 * @param tone tom do status; estorno em curso e falha pedem cores diferentes
 */
export const checkoutColumns = (
  theme: Theme,
  tone: (checkout: ParkSelfStorageCheckout) => 'warning' | 'error' | 'default'
): DataTableColumn<ParkSelfStorageCheckout>[] => {
  const secundario = { color: theme.text.opacity }

  return [
    {
      id: 'codigo',
      header: 'Locação',
      width: 150,
      cell: (checkout) => (
        <span className="font-mono text-sm font-semibold">
          {checkout.transactionCode || '-'}
        </span>
      )
    },
    {
      id: 'modulocker',
      header: 'Modulocker',
      cell: (checkout) => (
        <span className="text-sm">{checkout.modulocker || '-'}</span>
      )
    },
    {
      id: 'valor',
      header: 'Valor',
      width: 120,
      align: 'right',
      cell: (checkout) => (
        <span className="text-sm font-semibold tabular-nums">
          {formatCurrency(checkout.amount) || '-'}
        </span>
      )
    },
    {
      id: 'meio',
      header: 'Meio',
      width: 150,
      cell: (checkout) => (
        <span className="text-sm" style={secundario}>
          {checkout.paymentType || '-'}
        </span>
      )
    },
    {
      id: 'status',
      header: 'Status',
      width: 200,
      cell: (checkout) => (
        <StatusBadge tone={tone(checkout)} dot>
          {checkout.paymentStatus}
        </StatusBadge>
      )
    },
    {
      id: 'pago',
      header: 'Pago em',
      width: 150,
      cell: (checkout) => (
        <span className="text-sm whitespace-nowrap" style={secundario}>
          {checkout.paidAt
            ? dayjs(checkout.paidAt).format('DD/MM/YYYY HH:mm')
            : '-'}
        </span>
      )
    }
  ]
}
