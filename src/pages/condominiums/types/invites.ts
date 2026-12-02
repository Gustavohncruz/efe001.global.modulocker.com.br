export interface IInviteResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  name: string
  phone: string
  document: string
  docType: number
  masterAdmin: boolean
  useManagementApp: boolean
  useSupport: boolean
  expiresAt: string
  token: string
  activeted: boolean
  condos: string[]
}
