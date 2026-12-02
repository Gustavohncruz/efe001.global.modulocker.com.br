import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate } from '@/utils'

export const residentValidationSchema = Yup.object().shape({
  name: Yup.string().required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value) =>
      value ? phoneValidate(value) : false
    ),
  condoId: Yup.string().required(MESSAGES.validation.required),
  units: Yup.array()
    .of(
      Yup.object({
        kindId: Yup.string().required(),
        value: Yup.string().required()
      })
    )
    .min(1, 'Preencha a unidade completa')
    .required(MESSAGES.validation.required),
  isHandicap: Yup.boolean(),
  receiveOnlyOnHandiBoxes: Yup.boolean(),
  isIfoodUser: Yup.boolean()
})

/** Convite: o condomínio já vem do contexto da listagem, só o telefone é digitado. */
export const residentInviteValidationSchema = Yup.object().shape({
  condoId: Yup.string().required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value) =>
      value ? phoneValidate(value) : false
    )
})
