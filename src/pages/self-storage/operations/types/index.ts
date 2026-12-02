export interface IOperationFormValues {
  name: string
  owner?: string
  operationMode: string
  showMultipleAskToFinish: boolean
  hasPayment: boolean
  pixEnabled: boolean
  creditCardEnabled: boolean
  debitCardEnabled: boolean
  hasLimitTime: boolean
}

export type DataDaysSettings = {
  id?: string
  allDays: boolean
  start: string
  end: string
}

export type Operation = {
  id?: string
  name: string
  ownerId?: string
  ownerName?: string
  hasPayment: boolean
  pixEnabled: boolean
  creditCardEnabled: boolean
  debitCardEnabled: boolean
  hasLimitTime: boolean
  hasExtraTax?: boolean
  gvOperationMode: number | string
  showMultipleAskToFinish: boolean
  daysSettings: DataDaysSettings[]
}

export type DataBillingPeriods = {
  id?: string
  /** Chave interna de UI para edição das linhas (removida do payload). */
  uid?: string
  box: number | 'P' | 'M' | 'G' | 'GG' | 'XG'
  price?: number
  periodTime?: number
  periodUnit?: string
  periodUnitId?: string
  justForPeriod?: boolean
}

export type BillingTax = {
  id?: string
  box: number | 'P' | 'M' | 'G' | 'GG' | 'XG'
  price?: number
  periodTime?: number
  periodUnit?: string
  periodUnitId?: string
  justForPeriod?: boolean
}

export type BillingPeriods = {
  billingPeriods: BillingTax[]
}

export type ExtraTax = {
  extraBilling?: BillingTax[]
}

export type OperationSetting = Operation & BillingPeriods & ExtraTax

export type OperationSettingResponse = {
  createdAt?: string
  state?: 'active' | 'inactive'
} & OperationSetting

export type EditExtraTax = {
  price: number | string
  periodTime?: number
  periodUnitId?: string
  periodUnit?: string
}

export type OperationId = {
  id: string
}

export type PeriodItem = {
  id: string
  unit: 'Minuto' | 'Hora' | 'Dia' | 'Preço único'
  justForPeriod: boolean
}

export const BOX_SIZE_OPTIONS = [
  { label: 'P', value: '0' },
  { label: 'M', value: '1' },
  { label: 'G', value: '2' },
  { label: 'GG', value: '3' },
  { label: 'XG', value: '4' }
]

export const BOX_LABEL: Record<number, string> = {
  0: 'P',
  1: 'M',
  2: 'G',
  3: 'GG',
  4: 'XG'
}

export const BOX_FROM_STRING: Record<string, number> = {
  P: 0,
  M: 1,
  G: 2,
  GG: 3,
  XG: 4
}

export const OPERATION_MODE_OPTIONS = [
  { label: 'Único (1 Depósito / 1 Retirada)', value: '0' },
  { label: 'Livre', value: '1' }
]

export const OPERATION_MODE_LABELS: Record<string, string> = {
  Binary: 'Único (1 Depósito / 1 Retirada)',
  MultipleDoorOpenings: 'Livre',
  '0': 'Único (1 Depósito / 1 Retirada)',
  '1': 'Livre'
}
