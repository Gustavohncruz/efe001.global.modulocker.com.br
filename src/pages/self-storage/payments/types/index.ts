export interface IPaymentResponse {
  id: string
  ownerId: string
  amount: number
  expiresAt: string
  transactionId: string
  transactionCode: string
  modulocker: string
  modulockerId: string
  purpose: number
  paymentType: string
  paymentStatus: string
  canRefund: boolean
  paidAt: string
}

export const PAYMENT_PURPOSE_LABELS: Record<number, string> = {
  0: 'Locação',
  1: 'Tarifa Adicional'
}

export const PAYMENT_STATUS_LABELS: Record<number, string> = {
  0: 'Aguardando Pagamento',
  1: 'Pagamento Recebido',
  2: 'Falha ao Solicitar Pagamento',
  3: 'Falha ao Receber Pagamento',
  4: 'Aguardando Devolução',
  5: 'Devolvido'
}
