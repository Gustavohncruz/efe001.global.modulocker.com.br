import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const modulockerStepSchema = Yup.object().shape({
  ownerId: Yup.string().trim().required(MESSAGES.validation.required),
  description: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
    .required(MESSAGES.validation.required)
})
