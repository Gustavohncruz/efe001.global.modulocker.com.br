import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

const { validation } = MESSAGES

export const validationSchema = Yup.object().shape({
  password: Yup.string()
    .min(8, validation.minPassword(8))
    .matches(/[A-Z]/, validation.passwordUppercase)
    .matches(/[a-z]/, validation.passwordLowercase)
    .matches(/[0-9]/, validation.passwordNumber)
    .matches(/[+.[\]*~_@#:?-]/, validation.passwordSpecialChar)
    .matches(/^\S+$/, validation.passwordNoSpaces)
    .required(validation.required),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), undefined], validation.passwordsMustMatch)
    .required(validation.required),
})