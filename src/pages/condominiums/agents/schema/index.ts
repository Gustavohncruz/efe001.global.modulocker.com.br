import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate, validateCNPJ, validateCPF } from '@/utils'

export const agentsValidationSchema = Yup.object().shape({
  name: Yup.string().when('docType', {
    is: 'CPF',
    then: (schema) => schema.required(MESSAGES.validation.required),
  }),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value) =>
      value ? phoneValidate(value) : false
    ),
  docType: Yup.string().required(MESSAGES.validation.required),
  document: Yup.string().when('docType', {
    is: 'CPF',
    then: (schema) =>
      schema
        .required(MESSAGES.validation.required)
        .test('is-valid-cpf', 'CPF inválido', (value) =>
          value ? validateCPF(value) : false
        ),
    otherwise: (schema) =>
      schema.when('docType', {
        is: 'CNPJ',
        then: (innerSchema) =>
          innerSchema
            .required(MESSAGES.validation.required)
            .test('is-valid-cnpj', 'CNPJ inválido', (value) =>
              value ? validateCNPJ(value) : false
            ),
      }),
  }),
  condos: Yup.string().required(MESSAGES.validation.required),
  profileId: Yup.string().required(MESSAGES.validation.required),
  company: Yup.string().nullable(),
  companyCnpj: Yup.string()
    .nullable()
    .when(['docType', 'company'], {
      is: (docType: string, company: string) =>
        docType === 'CPF' && !!company,
      then: (schema) => schema.required(MESSAGES.validation.required),
    })
    .test('is-valid-cnpj', 'CNPJ inválido', (value) =>
      value ? validateCNPJ(value) : true
    ),
})

export const condoPhoneValidationSchema = Yup.object().shape({
  condos: Yup.string().required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value) =>
      value ? phoneValidate(value) : false
    ),
  profileId: Yup.string().required(MESSAGES.validation.required),
  docType: Yup.string().required(MESSAGES.validation.required),
  document: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-cnpj', 'CNPJ inválido', (value) =>
      value ? validateCNPJ(value) : false
    ),
  useManagementApp: Yup.boolean(),
  canUseSupport: Yup.boolean(),
})
