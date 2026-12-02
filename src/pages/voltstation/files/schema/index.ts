import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const uploadFileSchema = Yup.object().shape({
  file: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string().required(MESSAGES.validation.required)
})

export const editDescriptionSchema = Yup.object().shape({
  mediaId: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string().required(MESSAGES.validation.required)
})
