export interface IVoltsOwnerDevice {
  id: string
  serialNumber: string
  code?: string
  disabled?: boolean
  brokerSynched?: boolean
  description: string
}

export interface IVoltsOwnersResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  name: string
  phone: string
  userId: string
  voltstations: IVoltsOwnerDevice[]
}

export interface IVoltsOwnerFormValues {
  name: string
  phone: string
}

export interface IVoltsOwnerInvite {
  name: string
  phone: string
}

export interface IVoltsOwnerInviteResponse {
  id: string
  name: string
  phone: string
  expiresAt: string
  createdAt: string
  updatedAt: string
  state: string
  activeted: boolean
}

export interface IVoltsOwnerInviteConfirm {
  token: string
  name: string
  password: string
}

export interface IVoltsOwnerInviteConfirmFormValues
  extends IVoltsOwnerInviteConfirm {
  confirmPassword: string
}

export interface IVoltsOwnerEdit {
  ownerId: string
  name: string
  phone: string
}
