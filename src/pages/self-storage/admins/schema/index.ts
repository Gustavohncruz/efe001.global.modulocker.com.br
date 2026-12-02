import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

/** Schema do convite de administrador. `requireOwner` para perfis backoffice. */
export const adminInviteSchema = (requireOwner: boolean) =>
  Yup.object().shape({
    owner: requireOwner
      ? Yup.string().trim().required(MESSAGES.validation.required)
      : Yup.string(),
    name: Yup.string()
      .trim()
      .max(150, 'O campo deve ter menos que 150 caracteres')
      .required(MESSAGES.validation.required),
    profile: Yup.string().required(MESSAGES.validation.required),
    phone: Yup.string()
      .transform((val) => (val ? val.replace(/\D/g, '') : val))
      .min(10, MESSAGES.validation.phone)
      .required(MESSAGES.validation.required),
    email: Yup.string()
      .nullable()
      .email('E-mail inválido')
      .max(64, 'O campo deve ter menos que 64 caracteres'),
  })
