export type GvOffModulockerState = 'active' | 'inactive' | 'locked'

export interface IGvOffDraftSetting {
  id: string
  code: string
  setting: Record<string, string | number>
}

export interface IGvOffModulockerResponse {
  id: string
  serialNumber: string
  description: string
  code: string
  state: GvOffModulockerState | string
  online: boolean
  gvSynched: boolean
  draftSettings?: IGvOffDraftSetting
}

export interface IGvOffGenPinResponse {
  password: string
}
