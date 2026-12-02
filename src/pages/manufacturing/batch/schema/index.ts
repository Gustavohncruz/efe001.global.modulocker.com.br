import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const batchFormValidationSchema = Yup.object().shape({
  boardType: Yup.string().required(MESSAGES.validation.required),
  operator: Yup.string()
    .trim()
    .max(120, 'O campo deve ter menos que 120 caracteres')
    .required(MESSAGES.validation.required),
  pcbModel: Yup.string()
    .trim()
    .max(120, 'O campo deve ter menos que 120 caracteres'),
  plannedQty: Yup.string().matches(/^[0-9]*$/, 'Somente números'),
  notes: Yup.string()
    .trim()
    .max(1000, 'O campo deve ter menos que 1000 caracteres')
})

export const seedDevicesValidationSchema = Yup.object().shape({
  quantity: Yup.number()
    .typeError('Informe uma quantidade válida')
    .integer('Informe um número inteiro')
    .min(1, 'A quantidade deve ser no mínimo 1')
    .max(5000, 'A quantidade deve ser no máximo 5000')
    .required(MESSAGES.validation.required),
  firmwareVersion: Yup.string()
    .trim()
    .max(64, 'O campo deve ter menos que 64 caracteres')
})
