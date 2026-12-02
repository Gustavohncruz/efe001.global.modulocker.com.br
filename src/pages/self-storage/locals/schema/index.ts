import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

/**
 * Schema do formulário de local. `requireOwner` acompanha a exibição do select
 * de empresa (só perfis backoffice): exigir um campo que não está na tela
 * trava o submit sem erro visível.
 */
export const buildLocalFormSchema = (requireOwner: boolean) =>
  Yup.object().shape({
    owner: requireOwner
      ? Yup.string().trim().required(MESSAGES.validation.required)
      : Yup.string(),
    name: Yup.string()
      .trim()
      .max(200, 'O campo deve ter menos que 200 caracteres')
      .required(MESSAGES.validation.required),
    zipcode: Yup.string()
      .transform((val) => (val ? val.replace(/\D/g, '') : val))
      .length(8, 'Formato inválido')
      .required(MESSAGES.validation.required),
    street: Yup.string().trim().required(MESSAGES.validation.required),
    number: Yup.string().trim().required(MESSAGES.validation.required),
    complement: Yup.string()
      .nullable()
      .max(20, 'O campo deve ter menos que 20 caracteres'),
    neighborhood: Yup.string().trim().required(MESSAGES.validation.required),
    city: Yup.string().trim().required(MESSAGES.validation.required),
    uf: Yup.string().trim().required(MESSAGES.validation.required),
    maxConcurrentReservations: Yup.number(),
    modulockers: Yup.array(),
  })

export const localModulockerValidationSchema = Yup.object().shape({
  modulocker: Yup.string().required(MESSAGES.validation.required),
  description: Yup.string().required(MESSAGES.validation.required),
  operation: Yup.string().required(MESSAGES.validation.required),
})
