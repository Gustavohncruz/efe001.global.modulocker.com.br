import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const deleteOldestSchema = Yup.object().shape({
  count: Yup.number()
    .transform((value, original) => (original === '' ? undefined : value))
    .typeError(MESSAGES.validation.integer)
    .required(MESSAGES.validation.required)
    .integer(MESSAGES.validation.integer)
    .min(1, MESSAGES.validation.minValue(1))
})

export const ocrReportSchema = Yup.object().shape({
  from: Yup.date()
    .typeError(MESSAGES.validation.required)
    .required(MESSAGES.validation.required),
  to: Yup.date()
    .typeError(MESSAGES.validation.required)
    .required(MESSAGES.validation.required)
    .min(Yup.ref('from'), 'A data final deve ser igual ou posterior à inicial')
})
