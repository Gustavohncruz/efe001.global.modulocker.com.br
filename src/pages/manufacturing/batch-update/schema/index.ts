import * as Yup from 'yup'
import dayjs from 'dayjs'
import { MESSAGES } from '@/constants/messages'

export const campaignFormValidationSchema = Yup.object().shape({
  artifactId: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string()
    .trim()
    .max(1000, 'O campo deve ter menos que 1000 caracteres')
    .required(MESSAGES.validation.required),
  initAt: Yup.string()
    .nullable()
    .test(
      'is-future',
      'A data deve ser no futuro',
      (value) => !value || dayjs(value).endOf('day').isAfter(dayjs())
    ),
  devices: Yup.array()
    .of(Yup.string())
    .min(1, 'Selecione ao menos um dispositivo')
    .required('Selecione ao menos um dispositivo')
})
