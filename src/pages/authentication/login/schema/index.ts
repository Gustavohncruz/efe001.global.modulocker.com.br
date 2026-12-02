import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const validationSchema = Yup.object().shape({
  phone: Yup.string()
    .transform((val) => val.replace(/\D/g, ''))
    .required(MESSAGES.validation.required),
  password: Yup.string()
    .min(8, MESSAGES.validation.minPassword(8))
    .required(MESSAGES.validation.required),
})