import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate } from '@/utils'

export const preEnrollValidationSchema = Yup.object().shape({
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test('is-valid-phone', MESSAGES.validation.phone, (value) =>
      value ? phoneValidate(value) : false
    ),
  residents: Yup.array()
    .of(
      Yup.object({
        name: Yup.string()
          .min(2, MESSAGES.validation.min(2))
          .max(80, MESSAGES.validation.max(80))
          .required(MESSAGES.validation.required),
        // Um valor por nível de unidade do condomínio; a quantidade exigida é
        // injetada pela tela, que é quem conhece a estrutura carregada.
        kindValues: Yup.array()
          .of(Yup.string().trim().required('Preencha todos os níveis da unidade'))
          .required()
      })
    )
    .min(1, 'Informe ao menos um morador')
    .required()
})
