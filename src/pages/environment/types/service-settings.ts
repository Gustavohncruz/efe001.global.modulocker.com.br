export type ServiceSettingsFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'enum'
  | 'json'
  | 'url'

export interface IServiceSettingsField {
  key: string
  label: string
  description?: string
  type: ServiceSettingsFieldType
  secret?: boolean
  required?: boolean
  enumValues?: string[]
}

export interface IServiceSettingsSection {
  key: string
  label: string
  revision: number
  fields: IServiceSettingsField[]
  values: Record<string, unknown>
}

export interface IServiceSettings {
  serviceName: string
  sections: IServiceSettingsSection[]
}

export interface IServiceSettingsPutPayload {
  service: string
  section: string
  values: Record<string, unknown>
}

export interface IServiceSettingsPutResult {
  section: string
  revision: number
  changedPaths: string[]
}
