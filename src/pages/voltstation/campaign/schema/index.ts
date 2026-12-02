import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const campaignSchema = (isBackoffice: boolean) =>
  Yup.object().shape({
    ownerId: isBackoffice
      ? Yup.string().required(MESSAGES.validation.required)
      : Yup.string(),
    description: Yup.string().required(MESSAGES.validation.required),
    startedAt: Yup.date().required(MESSAGES.validation.required),
    media: Yup.string().required('Arquivo de mídia é obrigatório'),
    devices: Yup.array(),
    cep: Yup.string(),
    rua: Yup.string(),
    numero: Yup.string(),
    complemento: Yup.string(),
    bairro: Yup.string(),
    cidade: Yup.string(),
    uf: Yup.string(),
    pais: Yup.string()
  })
