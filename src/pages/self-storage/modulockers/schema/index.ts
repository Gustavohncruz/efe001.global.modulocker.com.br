import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { unmaskCNPJ, validateCNPJ } from '@/utils'

export const modulockerStepSchema = Yup.object().shape({
  ownerId: Yup.string().trim().required(MESSAGES.validation.required),
  description: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
    .required(MESSAGES.validation.required),
})

export const tefDataSchema = Yup.object().shape({
  elginTerminalId: Yup.string()
    .trim()
    .max(16, 'O campo deve ter menos que 16 caracteres')
    .required(MESSAGES.validation.required),
  elginTefCnpj: Yup.string()
    .transform((val) => (val ? unmaskCNPJ(val) : val))
    .length(14, 'Formato inválido')
    .test('is-valid-cnpj', 'CNPJ inválido', (value) =>
      value ? validateCNPJ(value) : false
    )
    .required(MESSAGES.validation.required),
})
