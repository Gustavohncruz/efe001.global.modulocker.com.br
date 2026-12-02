export type LegacyResidentState = 'active' | 'inactive' | 'locked'

export interface ILegacyResidentModulocker {
  serialNumber: string
  description: string | null
}

export interface ILegacyResidentCondo {
  id: string
  name: string
  modulockers: ILegacyResidentModulocker[]
}

export interface ILegacyResidentResponse {
  id: string
  name: string
  email: string | null
  phone: string | null
  state: LegacyResidentState
  appStatus: string | null
  lastLogin: string | null
  createdAt: string
  condominiums: ILegacyResidentCondo[]
}
