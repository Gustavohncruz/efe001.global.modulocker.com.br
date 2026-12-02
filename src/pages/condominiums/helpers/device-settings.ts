import type { ICondoDeviceSetting } from '../types'

export const SECRET_MASK = '****************'

export interface DeviceSettingsForm {
  list: {
    key: string
    value: unknown
    description?: string
    type?: string
    enumValues?: string[]
    readOnly: boolean
  }[]
  initialValues: Record<string, unknown>
  settingByKey: Map<string, ICondoDeviceSetting>
}

export const isMaskedSecret = (value: unknown) =>
  typeof value === 'string' && value.includes(SECRET_MASK)

const sameValue = (a: unknown, b: unknown) => String(a) === String(b)

/**
 * @param settings configurações como o `GET /device-settings/:serial` devolve
 * @returns lista do `DraftSettingsForm` ordenada pelo código, valores iniciais
 * por chave e o índice para achar a configuração no envio
 */
export const toDeviceSettingsForm = (
  settings: ICondoDeviceSetting[] = []
): DeviceSettingsForm => {
  const sorted = [...settings].sort((a, b) =>
    (a.code ?? '').localeCompare(b.code ?? '')
  )

  const initialValues: Record<string, unknown> = {}
  const settingByKey = new Map<string, ICondoDeviceSetting>()
  sorted.forEach((setting) => {
    initialValues[setting.key] = setting.value
    settingByKey.set(setting.key, setting)
  })

  const list = sorted.map((setting) => ({
    key: setting.key,
    value: setting.value,
    description: setting.code
      ? `${setting.code}${setting.description ? ` — ${setting.description}` : ''}`
      : setting.description,
    type: setting.type?.toLowerCase(),
    enumValues: setting.options?.map((option) => String(option.value)),
    readOnly: !setting.frontendEditable
  }))

  return { list, initialValues, settingByKey }
}

/**
 * @returns mensagem de erro por chave, só das configurações editáveis que
 * mudaram: número inválido ou segredo editado sem apagar a máscara
 */
export const validateDeviceSettings = (
  settingByKey: Map<string, ICondoDeviceSetting>,
  values: Record<string, unknown>
) => {
  const errors: Record<string, string> = {}

  Object.entries(values).forEach(([key, value]) => {
    const setting = settingByKey.get(key)
    if (!setting?.frontendEditable || sameValue(value, setting.value)) return

    if (isMaskedSecret(value)) {
      errors[key] = 'Apague o valor mascarado e digite o novo valor.'
      return
    }

    const isNumber = setting.type?.toLowerCase() === 'number'
    if (
      isNumber &&
      (String(value ?? '').trim() === '' || !Number.isFinite(Number(value)))
    ) {
      errors[key] = 'Informe um número.'
    }
  })

  return errors
}

/**
 * @returns `{ id, value }` das configurações editáveis que mudaram e passam na
 * validação, no formato do `PUT /device-settings`
 */
export const changedDeviceSettings = (
  settingByKey: Map<string, ICondoDeviceSetting>,
  values: Record<string, unknown>
) => {
  const errors = validateDeviceSettings(settingByKey, values)

  return Object.entries(values)
    .map(([key, value]) => ({ key, setting: settingByKey.get(key), value }))
    .filter(
      ({ key, setting, value }) =>
        setting?.frontendEditable &&
        !sameValue(value, setting.value) &&
        !errors[key]
    )
    .map(({ setting, value }) => ({ id: setting!.id, value }))
}
