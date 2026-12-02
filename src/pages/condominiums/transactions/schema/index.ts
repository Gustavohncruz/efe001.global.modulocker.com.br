import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const PICKUP_EXTENDED_HOURS_MIN = 1

export const pickupExtendedSchema = Yup.object({
  residentIndex: Yup.string().required(MESSAGES.validation.required),
  expiresIntervalHours: Yup.number()
    .typeError(MESSAGES.validation.required)
    .required(MESSAGES.validation.required)
    .integer('Informe um número inteiro')
    .min(PICKUP_EXTENDED_HOURS_MIN, `Mínimo de ${PICKUP_EXTENDED_HOURS_MIN} hora`)
})

export const pickupExtendedRecipientSchema = Yup.object({
  name: Yup.string().required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test(
      'phone-digits',
      'Telefone incompleto',
      (value) => (value ?? '').replace(/\D/g, '').length >= 10
    )
})
