import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate, unmaskCNPJ, validateCNPJ, validateCPF } from '@/utils'

export const contractOwnerFormSchema = Yup.object().shape({
  name: Yup.string()
    .max(200, 'O campo deve ter menos que 200 caracteres')
    .required(MESSAGES.validation.required),
  cpfCnpj: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-cpf-cnpj', 'CPF/CNPJ inválido', (value?: string) => {
      // Letras só existem no CNPJ alfanumérico, então o unmask preserva ambos.
      const clean = unmaskCNPJ(value ?? '')
      if (clean.length <= 11) return validateCPF(clean)
      if (clean.length === 14) return validateCNPJ(clean)
      return false
    }),
  email: Yup.string()
    .email('E-mail inválido')
    .required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value?: string) =>
      phoneValidate(value ?? '')
    ),
  cep: Yup.string().required(MESSAGES.validation.required),
  rua: Yup.string().required(MESSAGES.validation.required),
  numero: Yup.string().required(MESSAGES.validation.required),
  bairro: Yup.string().required(MESSAGES.validation.required),
  cidade: Yup.string().required(MESSAGES.validation.required),
  uf: Yup.string().required(MESSAGES.validation.required),
  pais: Yup.string().required(MESSAGES.validation.required)
})
