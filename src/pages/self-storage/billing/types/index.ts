export type BillingPeriod =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'biannual'
  | 'annual'
  | 'custom'

/** Chave usada na query da API (`locationIds` / `modulockerIds`). */
export type BillingFilterBy = 'locationIds' | 'modulockerIds' | ''

export interface BillingOption {
  label: string
  value: string
}

export interface BillingFiltersValues {
  period: BillingPeriod
  filterBy: BillingFilterBy
  selectedIds: string[]
  /** Só usados no período `custom`; a consulta só sai com os dois preenchidos. */
  startDate?: Date
  endDate?: Date
}

export const PERIOD_OPTIONS: { label: string; value: BillingPeriod }[] = [
  { label: 'Diário', value: 'daily' },
  { label: 'Semanal', value: 'weekly' },
  { label: 'Mensal', value: 'monthly' },
  { label: 'Semestral', value: 'biannual' },
  { label: 'Anual', value: 'annual' },
  { label: 'Personalizado', value: 'custom' },
]

export const FILTER_BY_OPTIONS: { label: string; value: BillingFilterBy }[] = [
  { label: 'Local', value: 'locationIds' },
  { label: 'Modulocker', value: 'modulockerIds' },
]

/** Tipo de pagamento agregado retornado pelo faturamento. Valores em centavos. */
export interface BillingPaymentType {
  type: string
  amount: number
  count: number
  percentage: number
}

export interface BillingPeriodDetail {
  startDate?: string
  label?: string
  totalAmount: number
  totalTransactions: number
  totalPix: number
  totalCredit: number
  totalDebit: number
}

/** Resposta do endpoint `/billing`. Valores monetários em centavos. */
export interface IGetBillingResponse {
  totalAmount: number
  totalTransactions: number
  paymentTypes: BillingPaymentType[]
  periodDetails?: BillingPeriodDetail[]
}
