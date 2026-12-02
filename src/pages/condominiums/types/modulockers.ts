import type { PaginationInfo } from '@/types/common'

export interface ICondoModulockerBox {
  id: string
  tag: number
  slot: number
  size: string
  enrolled: boolean
  locked: boolean
  isThermal: boolean
  isHandicap: boolean
  isExclusiveForHandicap: boolean
  isTamper: boolean
}

export interface ICondoModulockerModule {
  id: string
  code: string
  description: string
  isHmi: boolean
  slot: number
  boxes: ICondoModulockerBox[]
}

export interface ICondoModulockerGroup {
  id: string
  ownerId: string
  ownerDescription: string
  type: string
}

export interface ICondoModulockerResponse {
  id: string
  serialNumber: string
  description: string
  activated: boolean
  state: string
  settingsCode: string
  isOnline: boolean
  ownerId?: string
  mlGroup?: ICondoModulockerGroup
  modules: ICondoModulockerModule[]
  connectionType?: ConnectionType | null
  simcardNumber?: string | null
  carrier?: string | null
  carrierAgent?: string | null
  phoneNumber?: string | null
  technology?: string | null
}

export type ModulockerState = 'active' | 'inactive'

/** Meio pelo qual o Modulocker fala com a plataforma. */
export type ConnectionType = 'Ethernet' | 'Wifi' | 'Modem' | 'MobileNetwork'

/** Tipos que consomem chip e, portanto, exigem o ICCID. */
export const MOBILE_CONNECTION_TYPES: ConnectionType[] = ['Modem', 'MobileNetwork']

export interface ICondoModulockerConnectionPayload {
  serialNumber: string
  connectionType: ConnectionType
  simcardNumber?: string | null
}

export interface ICondoModulockerSearchResult {
  data: ICondoModulockerResponse[]
  info: PaginationInfo
}

/** Entra na varredura de conexão e nos indicadores do parque, ou não. */
export type ConnScanState = 'activeOnScan' | 'outOfScan'

/**
 * Modulocker como devolvido por `/condo-modulocker-info/condo/:condoId`, que é
 * outro contrato: `/devices` (o `ICondoModulockerResponse` da listagem) não traz
 * o `connState`, e é ele que a varredura liga e desliga.
 */
export interface ICondoScanModulocker {
  id: string
  serialNumber: string
  description: string
  connState: ConnScanState
  state: string
  inactivatedByCondo?: boolean
}

export interface ICondoModulockerConnStatePayload {
  serialNumbers: string[]
  connState: ConnScanState
}

export interface ICondoBoxSettings {
  isThermal: boolean
  isHandicap: boolean
  isExclusiveForHandicap: boolean
  isTamper: boolean
}

export interface ICondoDeviceBoxesPayload {
  serialNumber: string
  modules: {
    id: string
    boxes: ({ id: string } & ICondoBoxSettings)[]
  }[]
}

export interface ICondoDeviceSetting {
  id: string
  key: string
  value: unknown
  type: string
  description: string
  code: string
  frontendEditable: boolean
  options?: { label: string; value: string }[]
}

export interface ICondoDeviceSettingsResponse {
  settings: ICondoDeviceSetting[]
}

/** Pedido de reconciliação mais recente: o banco passa a refletir o device */
export interface ICondoDeviceSettingsReconcile {
  id: string
  status: 'pending' | 'done' | 'failed'
  /** `from` nulo: a configuração não existia no servidor e foi criada */
  changed: { key: string; from: string | null; to: string }[]
  createdAt: string
  updatedAt: string
}

export interface ICondoDeviceSettingsPayload {
  serialNumber: string
  settings: { id: string; value: unknown }[]
}

export interface ICondoMlGroupResponse {
  id: string
  ownerId: string
  ownerDescription: string
  type?: string
}

export interface ICondoSetModuleBox {
  tag: number
  size: string
  slot: number
}

export interface ICondoSetModule {
  id: string
  code: string
  description: string
  boxes: ICondoSetModuleBox[]
}

export interface ICondoSet {
  id: string
  code: string
  description: string
  modules: ICondoSetModule[]
}

export interface ICondoModulockerPayload {
  id?: string
  ownerId?: string | null
  templateId?: string
  description: string
}

export interface ICondoModulockerLinkPayload {
  id: string
  condo: string
}

export interface ICondoModulockerInfoPayload {
  id: string
  description: string
}

export interface ICondoModulockerInfo extends ICondoScanModulocker {
  condo?: { id: string; name?: string } | null
}

export interface ICondoAddModulePayload {
  serialNumber: string
  moduleTemplateId: string
}

export interface ModulockerFormValues {
  ownerId: string
  description: string
}
