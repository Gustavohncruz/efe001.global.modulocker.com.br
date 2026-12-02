import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { addressChanges, type MaintenanceDraft } from '@/services/legacy'
import { validateCNPJ } from '@/utils'

const digits = (value?: string) => (value ?? '').replace(/\D/g, '')

/**
 * @param base a ficha como veio do banco; o que não mudou não é revalidado
 * @returns o schema do formulário de manutenção
 */
export const maintenanceSchema = (base: MaintenanceDraft) =>
  Yup.object({
    owner: Yup.object({
      cnpj: Yup.string().test(
        'cnpj',
        MESSAGES.validation.cnpj,
        (value) =>
          digits(value) === digits(base.owner.cnpj) ||
          (!!value && validateCNPJ(value))
      )
    }),
    address: Yup.object({
      zipCode: Yup.string().test(
        'cep',
        MESSAGES.validation.cep,
        (value) =>
          digits(value) === digits(base.address.zipCode) ||
          digits(value).length === 8
      ),
      cityId: Yup.string().test(
        'city',
        MESSAGES.validation.required,
        function (value) {
          return (
            !!value ||
            !addressChanges(
              base.address,
              this.parent as MaintenanceDraft['address']
            )
          )
        }
      )
    }),
    modulocker: Yup.object({
      cahtaValidityMinutes: Yup.number()
        .transform((value, original) => (original === '' ? undefined : value))
        .integer(MESSAGES.validation.integer)
        .min(0, MESSAGES.validation.minValue(0))
        .test(
          'required',
          MESSAGES.validation.required,
          (value) =>
            value !== undefined || base.modulocker.cahtaValidityMinutes === ''
        )
    })
  })
