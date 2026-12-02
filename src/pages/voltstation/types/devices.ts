export interface IVoltsDeviceResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  serialNumber: string
  code: string
  description: string
  activeted: boolean
  brokerPassword: string
  brokerSynched: boolean
  disabled: boolean
  vsc: string
  settingsSynched: boolean
  settings: { [key: string]: string | number | boolean }
  ownerId: string
  ownerName: string
  ownerPhone: string
  isAlive: boolean
}

export interface IVoltsDeviceGenerate {
  quantity: number
}

export interface IVoltsDeviceLinkOwner {
  ownerId: string
  voltstations: string[]
}

export interface IVoltsDeviceTransfer {
  ownerId: string
  inviteId?: string
  devices: string[]
}

export interface IVoltsDeviceUpdate {
  serialNumber: string
  description?: string
  activeted?: boolean
  disabled?: boolean
}

export interface IVoltsDeviceWriteSettings {
  serialNumber: string
  settings: { [key: string]: string | number | boolean }
}

export interface IVoltsDeviceForcedSettings {
  serialNumber: string
  raw: boolean
  message: string
  settings: { [key: string]: string | number | boolean | null }
}

export interface IVoltsDeviceFormValues {
  serialNumber: string
  id: string
  description: string
  activeted: boolean
  brokerPassword: string
  vsc: string
  disabled: boolean
}
