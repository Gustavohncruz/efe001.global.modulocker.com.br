import dayjs from 'dayjs'
import type { DataViewerField } from '@/components/common'
import { formatCurrency } from '@/utils'
import type { IPaymentResponse } from '../types'
import { PAYMENT_PURPOSE_LABELS } from '../types'

export const paymentsColumns = (): DataViewerField<IPaymentResponse>[] => [
  {
    id: 'transactionCode',
    label: 'Código Locação',
    width: 160,
    code: true,
    colSpan: 6,
    value: (payment) => payment.transactionCode
  },
  {
    id: 'amount',
    label: 'Valor',
    width: 130,
    align: 'right',
    colSpan: 6,
    value: (payment) => formatCurrency(payment.amount / 100)
  },
  {
    id: 'paidAt',
    label: 'Data do Pagamento',
    width: 170,
    colSpan: 6,
    value: (payment) =>
      payment.paidAt ? (
        <span className="whitespace-nowrap">
          {dayjs(payment.paidAt).format('DD/MM/YYYY HH:mm:ss')}
        </span>
      ) : null
  },
  {
    id: 'purpose',
    label: 'Tipo',
    width: 170,
    colSpan: 6,
    value: (payment) =>
      PAYMENT_PURPOSE_LABELS[payment.purpose] ?? String(payment.purpose)
  },
  {
    id: 'paymentType',
    label: 'Meio Pgto.',
    width: 130,
    align: 'center',
    colSpan: 6,
    value: (payment) => payment.paymentType
  },
  {
    id: 'paymentStatus',
    label: 'Status Pgto.',
    width: 140,
    align: 'center',
    colSpan: 6,
    value: (payment) => payment.paymentStatus
  }
]
