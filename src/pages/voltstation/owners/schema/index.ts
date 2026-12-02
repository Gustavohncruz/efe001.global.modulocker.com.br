import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

const { validation } = MESSAGES

export const ownerFormSchema = Yup.object().shape({
  name: Yup.string().required(validation.required),
  phone: Yup.string()
    .transform((value) =>
      value ? value.replace(/\D/g, '').replace(/^55/, '') : ''
    )
    .required(validation.required)
    .test(
      'valid-phone',
      validation.phone,
      (value) => !!value && value.length === 11
    )
})

export const confirmInviteSchema = Yup.object().shape({
  token: Yup.string().required(validation.required),
  name: Yup.string().required(validation.required),
  password: Yup.string()
    .min(8, validation.minPassword(8))
    .max(16, 'A senha deve ter no máximo 16 caracteres')
    .matches(/[A-Z]/, validation.passwordUppercase)
    .matches(/[a-z]/, validation.passwordLowercase)
    .matches(/[0-9]/, validation.passwordNumber)
    .matches(/[!@#$%^&*]/, validation.passwordSpecialChar)
    .matches(/^\S+$/, validation.passwordNoSpaces)
    .required(validation.required),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), undefined], validation.passwordsMustMatch)
    .required(validation.required)
})
