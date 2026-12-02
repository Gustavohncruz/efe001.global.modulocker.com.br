import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import type { IMlswSetting } from '../../types'

/**
 * O serial não entra no formulário: ele nasce no banco, por trigger, no formato
 * `MLSW-000000`. O template é opcional porque o equipamento costuma ser
 * cadastrado antes de se saber a grade física.
 */
export const mlswFormValidationSchema = Yup.object().shape({
  description: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
    .required(MESSAGES.validation.required),
  templateId: Yup.string().nullable()
})

/**
 * Validação das settings a partir do catálogo que o ews008 devolve: só as
 * numéricas com limites ganham regra, os mesmos que o servidor confere.
 */
export const mlswSettingsValidationSchema = (settings: IMlswSetting[]) =>
  Yup.object().shape(
    Object.fromEntries(
      settings
        .filter(
          (setting) =>
            setting.type === 'Number' &&
            setting.min !== undefined &&
            setting.max !== undefined
        )
        .map((setting) => {
          const range = `Informe um valor entre ${setting.min} e ${setting.max}`

          return [
            setting.key,
            Yup.number()
              .typeError(range)
              .min(setting.min as number, range)
              .max(setting.max as number, range)
              .required(MESSAGES.validation.required)
          ]
        })
    )
  )
