import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const generateDevicesSchema = Yup.object().shape({
  quantity: Yup.number()
    .typeError(MESSAGES.validation.required)
    .min(1, 'É necessário gerar pelo menos 1 dispositivo')
    .max(50, 'Não é possível gerar mais de 50 dispositivos')
    .required(MESSAGES.validation.required)
})

export const selectOwnerSchema = Yup.object().shape({
  owner: Yup.string().required(MESSAGES.validation.required)
})

export const deviceDetailsSchema = Yup.object().shape({
  description: Yup.string().required(MESSAGES.validation.required)
})
