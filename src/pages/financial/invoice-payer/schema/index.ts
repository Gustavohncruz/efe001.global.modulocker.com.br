import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate, unmaskCNPJ, validateCNPJ, validateCPF } from '@/utils'

export const invoicePayerFormSchema = Yup.object().shape({
  contractOwnerId: Yup.string().required(MESSAGES.validation.required),
  name: Yup.string().required(MESSAGES.validation.required),
  cpfCnpj: Yup.string().test(
    'is-valid-cpf-cnpj',
    'CPF/CNPJ inválido',
    (value?: string) => {
      // Letras só existem no CNPJ alfanumérico, então o unmask preserva ambos.
      const clean = unmaskCNPJ(value ?? '')
      if (!clean) return true
      if (clean.length <= 11) return validateCPF(clean)
      if (clean.length === 14) return validateCNPJ(clean)
      return false
    }
  ),
  email: Yup.string()
    .email('E-mail inválido')
    .required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value?: string) =>
      phoneValidate(value ?? '')
    )
})
