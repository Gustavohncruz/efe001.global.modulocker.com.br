import type { PaginationInfo } from '@/types/common'

export type LegacyUserState = 0 | 3 | 4

export interface ILegacyUserRow {
  id: string
  legacyCode: number
  name: string
  phone: string
  cpf: string
  email: string
  activated: boolean
  updatedAt: string
  condoId: string
  condoDescription: string
  modulockerId: string
  mlSN: string
  mcmDescription: string
  unit: string
  state: LegacyUserState
  stateLabel: string | null
  admin: boolean
}

export interface ILegacyUserSearchResult {
  info: PaginationInfo
  data: ILegacyUserRow[]
}

export interface ILegacyUserComplement {
  id: string
  kind: string
  value: string
}

export interface ILegacyUserModulocker {
  modulockerId: string
  mlSN: string
  mcmDescription: string
  condoId: string
  condoDescription: string
  state: LegacyUserState
  stateLabel: string | null
  admin: boolean
  complements: ILegacyUserComplement[]
}

export interface ILegacyUserDetails {
  id: string
  legacyCode: number
  name: string
  phone: string
  cpf: string
  email: string
  nickname: string
  notes: string
  isHandicap: boolean
  receiveInCommonBoxes: boolean
  activated: boolean
  updatedAt: string
  modulockers: ILegacyUserModulocker[]
}

export interface ILegacyUserUpdate {
  name?: string
  isHandicap?: boolean
  receiveInCommonBoxes?: boolean
  complements?: { id: string; value: string }[]
}

export interface ILegacyPendingUser {
  id: string
  legacyCode: number
  name: string
  phone: string
  unit: string
  state: 3 | 4
  stateLabel: string | null
  updatedAt: string
}

export interface ILegacyPendingDecidePayload {
  condoId: string
  userId: string
  approve: boolean
}

export interface ILegacyCondoKind {
  id: number
  name: string
  onlyNumber: boolean
  freeText: boolean
  values: string[]
}

export interface ILegacyCondoKinds {
  condoId: number
  kinds: ILegacyCondoKind[]
}
