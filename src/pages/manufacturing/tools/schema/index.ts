import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const toolFormValidationSchema = Yup.object().shape({
  boardType: Yup.string().required(MESSAGES.validation.required),
  version: Yup.string()
    .trim()
    .max(64, 'O campo deve ter menos que 64 caracteres')
    .required(MESSAGES.validation.required),
  description: Yup.string()
    .trim()
    .max(1000, 'O campo deve ter menos que 1000 caracteres'),
  // Espelho do nome do arquivo escolhido — o File fica no estado da tela.
  file: Yup.string().required('Envie o arquivo .zip do pacote')
})
