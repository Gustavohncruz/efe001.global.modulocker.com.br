export type UiSettingsValue = string | number | boolean

export type UiSettingsGroupValues = Record<string, UiSettingsValue>

export type UiSettings = Record<string, UiSettingsGroupValues>

interface UiSettingsFieldBase {
  name: string
  label: string
}

export type UiSettingsField =
  | (UiSettingsFieldBase & { type: 'boolean' })
  | (UiSettingsFieldBase & { type: 'number'; min?: number; max?: number })
  | (UiSettingsFieldBase & { type: 'text' })
  | (UiSettingsFieldBase & {
      type: 'select'
      options: { value: string; label: string }[]
    })

export interface UiSettingsGroup {
  key: string
  label: string
  defaults: UiSettingsGroupValues
  fields: UiSettingsField[]
}

export const UI_SETTINGS_GROUPS: UiSettingsGroup[] = []
