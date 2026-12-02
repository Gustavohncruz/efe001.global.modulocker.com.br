export type ResidentPreEnrollState = 'waiting' | 'acked' | 'notAcked'

export type ResidentPreEnrollSyncState =
  | 'pending'
  | 'sent'
  | 'failed'
  | 'exhausted'

export interface IPreEnrollResidentDetail {
  name: string
  kindValues: string[]
  isHandi?: boolean
  receiveOnlyOnAccessible?: boolean
  receiveIfood?: boolean
}

export interface IPreEnrollSyncCell {
  status: ResidentPreEnrollSyncState
  at?: string
  attempts: number
  errorMessage?: string
}

export interface IPreEnrollSyncDeviceCell extends IPreEnrollSyncCell {
  serialNumber: string
}

export interface IPreEnrollResidentStatus extends IPreEnrollResidentDetail {
  identifierId?: string
  condo: IPreEnrollSyncCell
  modulockers: IPreEnrollSyncDeviceCell[]
}

export interface IPreEnrollModulocker {
  serialNumber: string
  description: string
}

export interface IPreEnrollSyncRow {
  key: string
  condoName: string
  residentName: string
  serialNumber?: string
  description?: string
  sync?: IPreEnrollSyncCell
}

export interface IPreEnrollSyncCounters {
  sent: number
  pending: number
  failed: number
  exhausted: number
}

export interface IPreEnrollSummary {
  id: string
  phone: string
  /** Ausente na listagem escopada, que conhece o condomínio pela rota. */
  condo?: { id: string; name: string }
  state: ResidentPreEnrollState
  startedAt: string
  ackedAt?: string
  residentsCount: number
  synchedOnCondo: boolean
  synchedOnModulocker: boolean
  counters: IPreEnrollSyncCounters
  errorMessage?: string
}

export interface IPreEnrollDetail {
  id: string
  phone: string
  state: ResidentPreEnrollState
  startedAt: string
  ackedAt?: string
  condo: { id: string; name: string }
  synchedOnCondo: boolean
  synchedOnModulocker: boolean
  errorMessage?: string
  modulockers: IPreEnrollModulocker[]
  residents: IPreEnrollResidentStatus[]
}

export interface IPreEnrollPost {
  phone: string
  condoId: string
  names: IPreEnrollResidentDetail[]
}

export interface IPreEnrollPostResult {
  id: string
  slug: string
  link: string
  state: ResidentPreEnrollState
}

export interface IPreEnrollTermsInfo {
  valid: boolean
  state?: ResidentPreEnrollState
  condoName?: string
  phone?: string
  residents?: IPreEnrollResidentDetail[]
  unitKinds?: string[]
  terms?: string
}

export interface IPreEnrollAckResult {
  state: ResidentPreEnrollState
  ackedAt: string
  created: number
}

export interface IPreEnrollSearchResponse {
  info: {
    total: number
    size: number
    offset: number
    limit: number
    query?: string
  }
  data: IPreEnrollSummary[]
}
