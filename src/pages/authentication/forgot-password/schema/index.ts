import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate } from '@/utils'

export const validationSchema = Yup.object().shape({
  phone: Yup.string()
    .transform((val) => val.replace(/\D/g, ''))
    .test('phoneValidate', MESSAGES.validation.phone, (value) => phoneValidate(value || ''))
    .required(MESSAGES.validation.required),
})