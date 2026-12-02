import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const settingsTemplateSchema = Yup.object().shape({
  deviceType: Yup.string().trim().required(MESSAGES.validation.required),
  key: Yup.string()
    .trim()
    .matches(/^[A-Z0-9_]+$/, 'Use apenas letras maiúsculas, números e _')
    .required(MESSAGES.validation.required),
  type: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string().trim().required(MESSAGES.validation.required),
  defaultValue: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .when('type', {
      is: 'Number',
      then: (schema) =>
        schema.test('is-number', 'Informe um número', (value) =>
          value ? !Number.isNaN(Number(value)) : true
        )
    }),
  options: Yup.array()
    .of(
      Yup.object().shape({
        value: Yup.string().trim().required(MESSAGES.validation.required),
        label: Yup.string().trim().required(MESSAGES.validation.required)
      })
    )
    .when('type', {
      is: 'Enum',
      then: (schema) =>
        schema
          .min(1, 'Inclua ao menos uma opção')
          .test(
            'unique-values',
            'Há opções com o mesmo valor',
            (options) =>
              new Set((options ?? []).map((option) => option?.value)).size ===
              (options ?? []).length
          )
    })
})
