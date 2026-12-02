export interface IContractOwnerPayer {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  name: string
  cpfCnpj: string
  email: string
  phone: string
}

export type ContractDiscountValueType = 'Fixed' | 'Percentage'
export type ContractDiscountKind = 'increment' | 'discount'

export interface IContractDiscount {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  valueType: ContractDiscountValueType
  adjustmentValue: number
  adjustmentType: 'Increment' | 'Discount'
  reason: string
  applied: boolean
}

export interface IContractDiscountPayload {
  id?: string
  contractId?: string
  type: ContractDiscountKind | ''
  valueType: ContractDiscountValueType
  adjustmentValue: number
  reason: string
}

export interface IContractAttachment {
  id: string
  originalName: string
}

export interface IContractAttachmentsPayload {
  contractId: string
  attachments: File[]
}

export interface IContractPayload {
  id?: string
  startAt: string
  endAt?: string
  monthsDuration: number
  freeTrial: boolean
  freeTrialStartAt?: string
  freeTrialFinishAt?: string
  price: number
  dueDay: number
  interestPercentage: number
  finePercentage: number
  obs: string
  ownerId?: string
  payerId?: string
  condominium?: string
  condoId?: string
  condoName?: string
  autoRenew: boolean
  signedContract: boolean
  attachments?: File[]
  code: string
  activatedAt?: string
  status?: string
  adjustmentIndex: string
  lastAdjustmentAt?: string
}

export interface IContractResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  startAt: string
  endAt: string
  monthsDuration: number
  activatedAt: string
  freeTrial: boolean
  freeTrialStartAt?: string | null
  freeTrialFinishAt?: string | null
  price: number
  dueDay: number
  interestPercentage: string
  lastAdjustmentAt?: string | null
  adjustmentIndex: string
  finePercentage: string
  obs: string
  status: ContractStatus
  paymentStatus: ContractPaymentStatus
  condoId: string
  condoName: string
  code: string
  attachments: {
    id: string
    originalName: string
  }[]
  nextAdjustmentAt: string
  adjustmentPeriodMonths?: number
  autoRenew: boolean
  renewedAt?: string
  signedContract: boolean
  pendingAdjustment?: IContractDiscount
  owner: IContractOwnerPayer
  payer: IContractOwnerPayer
}

export type ContractStatus =
  | 'Active'
  | 'Expired'
  | 'Cancelled'
  | 'WaitingPriceAdjustment'
  | 'ExpiresSoon'
  | 'AdjustmentSoon'
  | 'StopedBillings'
  | 'WaitingAck'

export type ContractPaymentStatus = 'UpToDate' | 'Late'

export const CONTRACT_STATUS_LABEL: Record<ContractStatus, string> = {
  Active: 'Ativa',
  Expired: 'Vencida',
  Cancelled: 'Encerrada',
  WaitingPriceAdjustment: 'Aplicar Reajuste',
  ExpiresSoon: 'Vence em Breve',
  AdjustmentSoon: 'Aplicar Reajuste em Breve',
  StopedBillings: 'Cobranças Suspensas',
  WaitingAck: 'Aguardando Confirmação'
}

export const CONTRACT_PAYMENT_STATUS_LABEL: Record<
  ContractPaymentStatus,
  string
> = {
  UpToDate: 'Adimplente',
  Late: 'Em Atraso'
}

export const CONTRACT_STATUS_ORDER: ContractStatus[] = [
  'Active',
  'Expired',
  'Cancelled',
  'WaitingPriceAdjustment',
  'ExpiresSoon',
  'AdjustmentSoon',
  'StopedBillings',
  'WaitingAck'
]

export const CONTRACT_PAYMENT_STATUS_ORDER: ContractPaymentStatus[] = [
  'UpToDate',
  'Late'
]
