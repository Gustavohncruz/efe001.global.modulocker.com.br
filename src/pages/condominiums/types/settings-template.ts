export type SettingTemplateDeviceType =
  | 'MlCondominiums'
  | 'MlSelfStorage'
  | 'MlVoltStation'

export type SettingTemplateType = 'Text' | 'Number' | 'Boolean' | 'Enum'

export interface ISettingTemplateOption {
  value: string
  label: string
}

export interface ISettingTemplate {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  deviceType: string
  key: string
  type: string
  defaultValue: string
  description: string
  code: string
  frontendEditable: boolean
  deviceEditable: boolean
  isSecret: boolean
  options?: ISettingTemplateOption[]
}

export interface ISettingTemplatePayload {
  deviceType: SettingTemplateDeviceType
  key: string
  type: SettingTemplateType
  defaultValue: string
  description: string
  frontendEditable: boolean
  deviceEditable: boolean
  isSecret: boolean
  options?: ISettingTemplateOption[]
}
