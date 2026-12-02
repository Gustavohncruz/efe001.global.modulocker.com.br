import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { unmaskCNPJ, validateCNPJ } from '@/utils'

const stripNonDigits = (value?: string) =>
  value ? value.replace(/\D/g, '') : value

export const condominiumValidationSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .max(100, MESSAGES.validation.max(100))
    .required(MESSAGES.validation.required),
  cnpj: Yup.string()
    .transform((value?: string) => (value ? unmaskCNPJ(value) : value))
    .length(14, MESSAGES.validation.cnpj)
    .test('is-valid-cnpj', MESSAGES.validation.cnpj, (value) =>
      value ? validateCNPJ(value) : false
    )
    .required(MESSAGES.validation.required),
  description: Yup.string()
    .trim()
    .max(100, MESSAGES.validation.max(100))
    .required(MESSAGES.validation.required),
  cep: Yup.string()
    .transform(stripNonDigits)
    .length(8, MESSAGES.validation.cep)
    .required(MESSAGES.validation.required),
  rua: Yup.string().trim().required(MESSAGES.validation.required),
  numero: Yup.string().trim().required(MESSAGES.validation.required),
  complemento: Yup.string().nullable().max(100, MESSAGES.validation.max(100)),
  bairro: Yup.string().trim().required(MESSAGES.validation.required),
  cidade: Yup.string().trim().required(MESSAGES.validation.required),
  uf: Yup.string()
    .trim()
    .max(2, MESSAGES.validation.max(2))
    .required(MESSAGES.validation.required),
  pais: Yup.string().nullable(),
  validityMinutes: Yup.number()
})
