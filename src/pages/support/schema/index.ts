import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const supportValidationSchema = Yup.object().shape({
  mlId: Yup.string().required(MESSAGES.validation.required),
  author: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string().required(MESSAGES.validation.required)
})

export const evidenceValidationSchema = Yup.object().shape({
  file: Yup.string().required(MESSAGES.validation.required)
})
