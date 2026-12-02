import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const INSPECTION_TAG_MIN = 1
export const INSPECTION_HOURS_MIN = 1
export const INSPECTION_GUEST_NAME_MAX_LENGTH = 16

const wholeNumber = () =>
  Yup.number()
    .typeError(MESSAGES.validation.required)
    .required(MESSAGES.validation.required)
    .integer('Informe um número inteiro')

export const inspectionOpenSchema = Yup.object({
  guestName: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .max(
      INSPECTION_GUEST_NAME_MAX_LENGTH,
      `Máximo de ${INSPECTION_GUEST_NAME_MAX_LENGTH} caracteres`,
    ),
  guestPhone: Yup.string()
    .required(MESSAGES.validation.required)
    .test(
      'phone-digits',
      'Telefone incompleto',
      (value) => (value ?? '').replace(/\D/g, '').length >= 10,
    ),
  tag: wholeNumber().min(INSPECTION_TAG_MIN, `Box mínimo: ${INSPECTION_TAG_MIN}`),
  expiresIntervalHours: wholeNumber().min(
    INSPECTION_HOURS_MIN,
    `Mínimo de ${INSPECTION_HOURS_MIN} hora`,
  ),
})
