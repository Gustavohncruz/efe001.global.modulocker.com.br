import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { formatCurrency } from '@/utils'
import { INVOICE_STATUS_LABEL, type IInvoiceResponse } from '../../types'

const formatDate = (date?: string) =>
  date ? dayjs(date).format('DD/MM/YYYY') : '-'

const customColumns = () =>
  createTableColumns<IInvoiceResponse>([
    {
      id: 'row',
      cell: ({ row }) => {
        const invoice = row.original as IInvoiceResponse
        const isDiscount = invoice.adjustment?.adjustmentType === 'Discount'
        return (
          <div className="grid grid-cols-12 gap-2 items-start">
            <TdItem
              attribute="Data de Emissão"
              value={formatDate(invoice.emittedAt)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Código da Fatura"
              value={invoice.invoiceNumber || '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Vencimento"
              value={formatDate(invoice.dueDate)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Competência"
              value={invoice.competence || '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Status"
              value={INVOICE_STATUS_LABEL[invoice.status] ?? '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Valor do Contrato"
              value={formatCurrency(invoice.amount) || '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute={isDiscount ? 'Desconto Total' : 'Incremento Total'}
              value={formatCurrency(invoice.adjustmentAmount ?? 0)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Valor Final"
              value={formatCurrency(invoice.finalAmount) || '-'}
              colProps="col-span-6 md:col-span-2"
            />
            {invoice.adjustment && (
              <TdItem
                attribute={`Justificativa do ${isDiscount ? 'Desconto' : 'Incremento'}`}
                value={invoice.adjustment.reason || '-'}
                colProps="col-span-12"
              />
            )}
          </div>
        )
      }
    }
  ])

export { customColumns }
