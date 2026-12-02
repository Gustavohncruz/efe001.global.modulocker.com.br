import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import {
  UI_SETTINGS_GROUPS,
  type UiSettings,
  type UiSettingsField,
  type UiSettingsGroup
} from '@/constants/ui-settings'

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * @param raw valor cru vindo do backend (sessão ou resource)
 * @returns só os grupos que são objeto; qualquer outra coisa vira `{}`
 */
export const toUiSettings = (raw: unknown): UiSettings => {
  if (!isPlainObject(raw)) return {}

  return Object.fromEntries(
    Object.entries(raw).filter(([, group]) => isPlainObject(group))
  ) as UiSettings
}

/**
 * @param raw uiSettings compilados do perfil, como chegam no login
 * @param groups catálogo; o padrão é o do projeto
 * @returns cada grupo do catálogo com os padrões preenchidos e o que o perfil definiu por cima
 */
export const withUiSettingsDefaults = (
  raw: unknown,
  groups: UiSettingsGroup[] = UI_SETTINGS_GROUPS
): UiSettings => {
  const settings = toUiSettings(raw)

  return Object.fromEntries(
    groups.map((group) => [
      group.key,
      { ...group.defaults, ...(settings[group.key] ?? {}) }
    ])
  )
}

const fieldSchema = (field: UiSettingsField) => {
  const required = MESSAGES.validation.required

  switch (field.type) {
    case 'boolean':
      return Yup.boolean().required(required)
    case 'number': {
      let schema = Yup.number().typeError(required).required(required)
      if (field.min !== undefined) schema = schema.min(field.min)
      if (field.max !== undefined) schema = schema.max(field.max)
      return schema
    }
    case 'select':
      return Yup.string()
        .oneOf(field.options.map((option) => option.value))
        .required(required)
    default:
      return Yup.string().required(required)
  }
}

/**
 * @param groups catálogo; o padrão é o do projeto
 * @returns schema de `uiSettings`: cada grupo definido valida pelos campos do catálogo, e o grupo ausente passa
 */
export const uiSettingsSchema = (
  groups: UiSettingsGroup[] = UI_SETTINGS_GROUPS
) =>
  Yup.object(
    Object.fromEntries(
      groups.map((group) => [
        group.key,
        Yup.object(
          Object.fromEntries(
            group.fields.map((field) => [field.name, fieldSchema(field)])
          )
        )
          .default(undefined)
          .notRequired()
      ])
    )
  )

/**
 * @param values uiSettings do formulário
 * @returns `null` quando nenhum grupo está definido, para o resource não opinar
 */
export const toUiSettingsPayload = (values: UiSettings): UiSettings | null =>
  Object.keys(values).length ? values : null
