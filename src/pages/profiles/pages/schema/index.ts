import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const validationSchema = Yup.object().shape({
  name: Yup.string().required(MESSAGES.validation.required),
  path: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string().required(MESSAGES.validation.required),
})
