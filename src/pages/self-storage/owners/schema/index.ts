import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { unmaskCNPJ, validateCNPJ } from '@/utils'

export const ownerFormValidationSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
    .required(MESSAGES.validation.required),
  cnpj: Yup.string()
    .transform((val) => (val ? unmaskCNPJ(val) : val))
    .length(14, 'Formato inválido')
    .test('is-valid-cnpj', 'CNPJ inválido', (value) =>
      value ? validateCNPJ(value) : false
    )
    .required(MESSAGES.validation.required),
  fantasyName: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
    .required(MESSAGES.validation.required),
  email: Yup.string()
    .nullable()
    .email('E-mail inválido')
    .max(64, 'O campo deve ter menos que 64 caracteres'),
  zipcode: Yup.string()
    .transform((val) => (val ? val.replace(/\D/g, '') : val))
    .length(8, 'Formato inválido')
    .required(MESSAGES.validation.required),
  street: Yup.string().trim().required(MESSAGES.validation.required),
  number: Yup.string().trim().required(MESSAGES.validation.required),
  complement: Yup.string()
    .nullable()
    .max(20, 'O campo deve ter menos que 20 caracteres'),
  neighborhood: Yup.string().trim().required(MESSAGES.validation.required),
  city: Yup.string().trim().required(MESSAGES.validation.required),
  uf: Yup.string().trim().required(MESSAGES.validation.required),
  supportPhone: Yup.string()
    .transform((val) => (val ? val.replace(/\D/g, '') : val))
    .min(10, MESSAGES.validation.phone)
    .required(MESSAGES.validation.required)
})

export const addAdminValidationSchema = Yup.object().shape({
  name: Yup.string().required(MESSAGES.validation.required),
  phone: Yup.string()
    .transform((val) => val.replace(/\D/g, ''))
    .min(10, MESSAGES.validation.phone)
    .required(MESSAGES.validation.required),
  profile: Yup.string().required(MESSAGES.validation.required)
})

export const addOwnerValidationSchema = Yup.object().shape({
  name: Yup.string().required(MESSAGES.validation.required),
  phone: Yup.string()
    .transform((val) => val.replace(/\D/g, ''))
    .min(10, MESSAGES.validation.phone)
    .required(MESSAGES.validation.required)
})

export const sumupDataValidationSchema = Yup.object().shape({
  apiToken: Yup.string().required(MESSAGES.validation.required),
  merchantCode: Yup.string().required(MESSAGES.validation.required)
})

export const efiPayDataValidationSchema = Yup.object().shape({
  clientId: Yup.string().required(MESSAGES.validation.required),
  clientSecret: Yup.string().required(MESSAGES.validation.required),
  chave: Yup.string().required(MESSAGES.validation.required),
  maxPaymentTime: Yup.number()
    .typeError(MESSAGES.validation.required)
    .min(1, MESSAGES.validation.required)
    .required(MESSAGES.validation.required),
  cert: Yup.mixed().required(MESSAGES.validation.required)
})
