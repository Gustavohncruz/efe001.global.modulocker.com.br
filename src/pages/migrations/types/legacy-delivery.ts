export const LegacyDeliveryTargetState = {
  waitingPickup: 'WAITING_PICKUP',
  expiredToCollect: 'EXPIRED_TO_COLLECT',
  boxPending: 'BOX_PENDING',
  picked: 'PICKED',
  collected: 'COLLECTED',
  canceled: 'CANCELED'
} as const

export type LegacyDeliveryTargetState = (typeof LegacyDeliveryTargetState)[keyof typeof LegacyDeliveryTargetState]

export const LegacyDeliveryImportResult = {
  imported: 'IMPORTED',
  finalized: 'FINALIZED',
  discarded: 'DISCARDED',
  alreadyImported: 'ALREADY_IMPORTED',
  error: 'ERROR'
} as const

export type LegacyDeliveryImportResult = (typeof LegacyDeliveryImportResult)[keyof typeof LegacyDeliveryImportResult]

export const legacyDeliveryTargetStateLabel: Record<
  LegacyDeliveryTargetState,
  string
> = {
  [LegacyDeliveryTargetState.waitingPickup]: 'Aguardando retirada',
  [LegacyDeliveryTargetState.expiredToCollect]:
    'Vencida → recolher (fluxo atual)',
  [LegacyDeliveryTargetState.boxPending]: 'Box pendente (fluxo atual)',
  [LegacyDeliveryTargetState.picked]: 'Retirada',
  [LegacyDeliveryTargetState.collected]: 'Recolhida pelo admin',
  [LegacyDeliveryTargetState.canceled]: 'Cancelada'
}

export const legacyDeliveryImportResultLabel: Record<
  LegacyDeliveryImportResult,
  string
> = {
  [LegacyDeliveryImportResult.imported]: 'Importada',
  [LegacyDeliveryImportResult.finalized]: 'Finalizada',
  [LegacyDeliveryImportResult.discarded]: 'Descartada',
  [LegacyDeliveryImportResult.alreadyImported]: 'Já importada',
  [LegacyDeliveryImportResult.error]: 'Erro'
}

export interface ILegacyDeliveryResident {
  name: string
  unit: string
}

export interface ILegacyDeliveryListItem {
  index: number
  legacyId: number
  boxTag: number
  legacyStatus: number
  legacyStatusLabel: string
  createdAt: number
  expiresAt: number
  pickTime: number
  residentName: string
  residentUnit: string
  otherResidents: ILegacyDeliveryResident[]
  suggestedState: LegacyDeliveryTargetState | null
  suggestedDiscard: boolean
  imported: boolean
}

export interface ILegacyDeliveryListResponse {
  legacySerialNumber: string
  items: ILegacyDeliveryListItem[]
}

export interface ILegacyDeliveryLookupResident {
  name: string
  unit?: string
}

export interface ILegacyDeliveryLookupItem {
  legacyId: number
  found: boolean
  deliveryId?: string
  code?: string
  fsmState?: string
  tag?: number
  expiresAt?: string
  residents?: ILegacyDeliveryLookupResident[]
}

export type ILegacyDeliveryLookupResponse = ILegacyDeliveryLookupItem[]

export interface ILegacyDeliveryImportItem {
  legacyId: number
  deliveryId?: string
  code?: string
  targetState?: LegacyDeliveryTargetState
  newQrCode: boolean
  discard: boolean
}

export interface ILegacyDeliveryImportPayload {
  notifyMigration: boolean
  items: ILegacyDeliveryImportItem[]
}

export interface ILegacyDeliveryImportResultItem {
  legacyId: number
  result: LegacyDeliveryImportResult
  message: string
}

export interface ILegacyDeliveryImportResponse {
  items: ILegacyDeliveryImportResultItem[]
  boxesChanged: number
}

export interface ILegacyDeliveryUndoRedoResponse {
  applied: boolean
  boxesChanged: number
  message: string
}

export interface IMqttProcedureEnvelope<T> {
  code: number | string
  procedure: string
  response?: T
}

export interface ILegacyDeliveryRow extends ILegacyDeliveryListItem {
  found: boolean
  hasResident: boolean
  deliveryId: string | null
  code: string | null
  targetState: LegacyDeliveryTargetState | null
  newQrCode: boolean
  discard: boolean
  result: ILegacyDeliveryImportResultItem | null
}
