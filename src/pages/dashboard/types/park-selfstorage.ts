import type { IPaymentResponse } from '@/pages/self-storage/payments/types'

export type ParkSelfStorageWindow = '24h' | '7d' | '15d' | '30d'

export type ParkSelfStorageFilter =
  | 'todos'
  | 'online'
  | 'offline'
  | 'estornos'
  | 'falhas-pagamento'

export type CheckoutStatusKey =
  | 'WaitingPayment'
  | 'PaymentReceived'
  | 'FailedToRequestPayment'
  | 'FailedToReceive'
  | 'WaitingDevolving'
  | 'Devolved'

export interface ParkSelfStorageRange {
  startDate: string
  endDate: string
}

export interface ParkSelfStorageCheckoutParams {
  status: CheckoutStatusKey
  limit: number
  order?: 'createdAt' | 'devolvedAt'
  range?: ParkSelfStorageRange
}

export type ParkSelfStorageCheckout = IPaymentResponse
