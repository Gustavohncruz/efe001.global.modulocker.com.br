export interface ILegacyDraftSettings {
  id: string
  code: string
  setting: { [key: string]: string | number | boolean }
}

export interface ILegacyModulockerResponse {
  carrier?: string
  connIgnore: boolean
  description: string
  draftSettings: ILegacyDraftSettings
  id?: string
  mlId: string
  serialNumber: string
  simCard?: string
}

export interface ILegacyModulockerPayload {
  mlSerialNumber: string
}