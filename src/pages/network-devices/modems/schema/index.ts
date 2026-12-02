import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

/**
 * Série, nome da rede e senha do Wi-Fi não entram no formulário: os três nascem
 * no backend. Só a descrição é obrigatória — operadora, APN e linha costumam ser
 * conhecidas depois, com o chip em mãos.
 */
export const modemFormValidationSchema = Yup.object().shape({
  description: Yup.string()
    .trim()
    .max(150, 'O campo deve ter menos que 150 caracteres')
    .required(MESSAGES.validation.required),
  operator: Yup.string().nullable(),
  apn: Yup.string().trim().max(64).nullable(),
  hasApnCredentials: Yup.boolean(),
  apn_user: Yup.string()
    .trim()
    .max(64)
    .when('hasApnCredentials', {
      is: true,
      then: (schema) => schema.required(MESSAGES.validation.required)
    }),
  apn_password: Yup.string()
    .trim()
    .max(128)
    .when('hasApnCredentials', {
      is: true,
      then: (schema) => schema.required(MESSAGES.validation.required)
    }),
  line: Yup.string().trim().max(24).nullable()
})

export const modemEditValidationSchema = modemFormValidationSchema.shape({
  model: Yup.string().required(MESSAGES.validation.required),
  apn_password: Yup.string().trim().max(128)
})

export const resetPulseValidationSchema = Yup.object().shape({
  durationSeconds: Yup.number()
    .transform((value, original) => (original === '' ? undefined : value))
    .typeError('Informe a duração em segundos')
    .integer('A duração deve ser um número inteiro de segundos')
    .min(1, 'A duração mínima é de 1 segundo')
    .max(60, 'A duração máxima é de 60 segundos')
    .required(MESSAGES.validation.required)
})
