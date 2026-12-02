import type { PaginationInfo } from '@/types/common'

export interface ILegacyMaintenanceRef {
  id: number | null
  name: string | null
}

export interface ILegacyMaintenanceOption {
  value: string | number | null
  name: string | null
}

export interface ILegacyMaintenanceListAddress {
  street: string | null
  number: string | null
  complement: string | null
  district: string | null
  zipCode: string | null
  city: string | null
  uf: string | null
}

export interface ILegacyMaintenanceListItem {
  id: string
  legacyId: number
  description: string
  serialNumber: string
  model: string | null
  status: ILegacyMaintenanceRef
  condoId: string | null
  condoDescription: string
  site: string
  address: ILegacyMaintenanceListAddress
  integrator: string | null
  userGroup: string | null
  activeUsers: number
  protobuffer: ILegacyMaintenanceRef | null
  managementNodejs: boolean
}

export interface ILegacyMaintenanceListResponse {
  info: PaginationInfo
  data: ILegacyMaintenanceListItem[]
}

export interface ILegacyMaintenanceDeliverySettings {
  deliverer: ILegacyMaintenanceOption | null
  sirenMode: ILegacyMaintenanceOption | null
  regularDeliveryMode: ILegacyMaintenanceOption | null
  viewQrCode: boolean | null
}

export interface ILegacyMaintenanceCondo {
  id: string | null
  legacyId: number | null
  site: string | null
  description: string | null
  integrator: {
    id: number | null
    uuid: string | null
    name: string | null
  } | null
}

export interface ILegacyMaintenanceOwner {
  legacyId: number | null
  razaoSocial: string | null
  cnpj: string | null
}

export interface ILegacyMaintenanceAddress {
  legacyId: number | null
  street: string | null
  number: string | null
  complement: string | null
  district: string | null
  zipCode: string | null
  city: { id: number | null; name: string | null; uf: string | null } | null
}

export interface ILegacyMaintenanceComplementType {
  id: number | null
  uuid: string | null
  name: string | null
  order: number | null
}

export interface ILegacyMaintenanceUserGroup {
  legacyId: number | null
  name: string | null
  backoffice: { legacyId: number | null; name: string | null } | null
}

export interface ILegacyMaintenanceBoxSize {
  id: number | null
  name: string | null
  height: number | null
  width: number | null
  depth: number | null
}

export interface ILegacyMaintenanceBox {
  legacyId: number
  tag: number
  number: number | null
  row: number | null
  column: number | null
  situation: number | null
  parameter: ILegacyMaintenanceRef | null
  handicap: boolean
  reserved: boolean
  thermal: boolean
  size: ILegacyMaintenanceBoxSize | null
}

export interface ILegacyMaintenanceLogicalUnit {
  legacyId: number | null
  uuid: string | null
  description: string | null
  status: number | null
  businessModel: ILegacyMaintenanceRef | null
}

export interface ILegacyMaintenanceModule {
  legacyId: number
  order: number | null
  description: string | null
  notes: string | null
  serialNumber: string | null
  bridgeAddr: string | null
  template: ILegacyMaintenanceRef | null
  logicalUnit: ILegacyMaintenanceLogicalUnit | null
  boxes: ILegacyMaintenanceBox[]
}

export interface ILegacyMaintenanceModulocker {
  id: string
  legacyId: number
  serialNumber: string | null
  label: string | null
  description: string | null
  notes: string | null
  ip: string | null
  status: ILegacyMaintenanceRef
  installedAt: string | null
  activatedAt: string | null
  uninstalledAt: string | null
  automaticApprove: boolean
  cahtaValidityMinutes: number | null
  partner: ILegacyMaintenanceRef | null
  modality: ILegacyMaintenanceRef | null
  contractType: ILegacyMaintenanceRef | null
  conciergeType: ILegacyMaintenanceRef | null
  model: ILegacyMaintenanceRef | null
  blockHandicap: boolean
  protobuffer: ILegacyMaintenanceRef | null
  broker: boolean
  tabletVersion: string | null
  latitude: number | string | null
  longitude: number | string | null
  deliverySettings: ILegacyMaintenanceDeliverySettings
  condo: ILegacyMaintenanceCondo
  owner: ILegacyMaintenanceOwner
  address: ILegacyMaintenanceAddress
  complementTypes: ILegacyMaintenanceComplementType[]
  userGroup: ILegacyMaintenanceUserGroup | null
  modules: ILegacyMaintenanceModule[]
}

export type LegacyMaintenanceCatalogName =
  | 'cities'
  | 'integrators'
  | 'statuses'
  | 'protobuffers'
  | 'partners'
  | 'modalities'
  | 'contract-types'
  | 'concierge-types'
  | 'complement-types'
  | 'templates'
  | 'box-parameters'
  | 'deliverers'
  | 'siren-modes'
  | 'regular-delivery-modes'
  | 'yes-no'

export interface ILegacyMaintenanceCatalogItem {
  id: number
  name: string
  uf?: string | null
}

export interface ILegacyMaintenanceTemplateBox {
  id: number
  order: number | null
  row: number | null
  column: number | null
  channel: number | null
  slotStart: number | null
  slotEnd: number | null
  size: { id: number; name: string }
}

export interface ILegacyMaintenanceTemplate extends ILegacyMaintenanceCatalogItem {
  sku: string | null
  boxes: ILegacyMaintenanceTemplateBox[]
}

export interface ILegacyMaintenanceModulockerPatch {
  site?: string
  condoDescription?: string
  integratorId?: number | null
  description?: string
  statusId?: number
  automaticApprove?: boolean
  serialNumber?: string
  ip?: string
  cahtaValidityMinutes?: number
  partnerId?: number
  modalityId?: number
  contractTypeId?: number
  conciergeTypeId?: number
  notes?: string
  blockHandicap?: boolean
  protobufferId?: number
}

export interface ILegacyMaintenanceDeliveryPatch {
  deliverer?: number
  sirenMode?: number
  regularDeliveryMode?: number
  viewQrCode?: boolean
}

export interface ILegacyMaintenanceAddressPatch {
  street?: string
  number?: string
  district?: string
  zipCode?: string
  cityId?: number
}
