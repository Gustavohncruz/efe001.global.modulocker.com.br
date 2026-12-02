export interface ILegacyTransactionState {
  code: number
  name: string | null
}

export interface ILegacyTransactionRecipient {
  name: string | null
  phone: string | null
}

export interface ILegacyTransactionsResponse {
  id: string
  legacyCode: number
  code: string | null
  condoId: string | null
  condoDescription: string | null
  mlSN: string | null
  mlDescription: string | null
  tag: number | null
  size: string | null
  transactionState: string | null
  legacyState: ILegacyTransactionState | null
  finished: boolean
  expired: boolean
  createdAt: string | null
  deliveredAt: string | null
  closedAt: string | null
  expiresAt: string | null
  stateChangedAt: string | null
  recipient: ILegacyTransactionRecipient
  unit: string | null
  description: string | null
  actions: string[]
}

export interface ILegacyTransactionStep {
  step: string | null
  legacyState: ILegacyTransactionState
  order: number
  at: string | null
  notes: string | null
}

export interface ILegacyTransactionLabel<T = string> {
  code: T
  label: string
}

export interface ILegacyTransactionRenewal {
  status: string
  queueState: number
  attempts: number
  requestedAt: string | null
  finishedAt: string | null
  response: {
    code: number
    message: string | null
  } | null
}

export interface ILegacyTransactionDetails extends ILegacyTransactionsResponse {
  modulockerId: string | null
  status: ILegacyTransactionLabel | null
  pickedAt: string | null
  collectedAt: string | null
  canceledAt: string | null
  lastEventAt: string | null
  deliveryMode: ILegacyTransactionLabel<number> | null
  carrier: number | null
  fsmState: string | null
  boxState: string | null
  pickedBy: string | null
  collectedBy: string | null
  canceledBy: string | null
  lastRenewal: ILegacyTransactionRenewal | null
  steps: ILegacyTransactionStep[]
}

export interface ILegacyTransactionActionResult {
  id: string
  legacyCode: number
  notes?: string
}

export interface ILegacyTransactionTicket extends ILegacyTransactionActionResult {
  ticket: string
  descr: string
}

export interface ILegacyPickupExtendedRecipient {
  name: string
  phone: string
}

export interface ILegacyPickupExtendedWhatsappResponse {
  results?: ILegacyTransactionActionResult[]
}
