import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const profileSchema = Yup.object().shape({
  name: Yup.string().trim().max(64).required(MESSAGES.validation.required),
  accountType: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string().trim().max(128).required(MESSAGES.validation.required)
})
