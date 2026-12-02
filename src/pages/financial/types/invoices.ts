export type InvoiceStatus = 'Pending' | 'Paid' | 'Overdue' | 'Cancelled'

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  Pending: 'Aguardando Pagamento',
  Paid: 'Paga',
  Overdue: 'Em Atraso',
  Cancelled: 'Cancelada'
}

export const INVOICE_STATUS_ORDER: InvoiceStatus[] = [
  'Pending',
  'Paid',
  'Overdue',
  'Cancelled'
]

export interface IInvoiceAdjustment {
  valueType: 'Fixed' | 'Percentage'
  adjustmentValue: number
  adjustmentType: 'Discount' | 'Increment'
  reason: string
}

export interface IInvoiceResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  dueDate: string
  issueDate: string
  amount: number
  adjustmentAmount: number
  finalAmount: number
  status: InvoiceStatus
  competence: string
  emittedAt: string
  paidAt: string
  hasReceipt: boolean
  invoiceUrl: string
  invoiceNumber: string
  canResendEmail: boolean
  adjustment?: IInvoiceAdjustment
}

export interface IInvoiceCancelPayload {
  id: string
  justification: string
}
