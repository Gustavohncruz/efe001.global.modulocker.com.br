import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { phoneValidate } from '@/utils'

/**
 * @param levelCount quantidade de tipos de complemento do condomínio legado
 */
export const legacyEnrollValidationSchema = (levelCount: number) =>
  Yup.object().shape({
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
          kindValues: Yup.array()
            .of(
              Yup.string().trim().required('Preencha todos os níveis da unidade')
            )
            .length(levelCount, 'Preencha todos os níveis da unidade')
            .required()
        })
      )
      .min(1, 'Informe ao menos um morador')
      .required()
  })
