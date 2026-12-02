import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const contractActionSchema = Yup.object().shape({
  justification: Yup.string().required(MESSAGES.validation.required)
})

export const contractAdjustPriceSchema = (currentPrice: number) =>
  Yup.object().shape({
    newPrice: Yup.number()
      .required(MESSAGES.validation.required)
      .positive('O valor deve ser positivo')
      .notOneOf([currentPrice], 'O valor deve ser diferente do atual'),
    justification: Yup.string().required(MESSAGES.validation.required)
  })

export const contractOwnerStepSchema = Yup.object().shape({
  ownerId: Yup.string().required(MESSAGES.validation.required)
})

export const invoicePayerStepSchema = Yup.object().shape({
  payerId: Yup.string().required(MESSAGES.validation.required)
})

export const contractFormSchema = Yup.object().shape({
  startAt: Yup.mixed().required(MESSAGES.validation.required),
  activatedAt: Yup.mixed().required(MESSAGES.validation.required),
  monthsDuration: Yup.number()
    .min(1, 'O período deve ser no mínimo 1 mês')
    .required(MESSAGES.validation.required),
  freeTrial: Yup.boolean(),
  freeTrialStartAt: Yup.mixed().when('freeTrial', {
    is: true,
    then: (schema) => schema.required(MESSAGES.validation.required),
    otherwise: (schema) => schema.notRequired()
  }),
  freeTrialFinishAt: Yup.mixed().when('freeTrial', {
    is: true,
    then: (schema) => schema.required(MESSAGES.validation.required),
    otherwise: (schema) => schema.notRequired()
  }),
  condominium: Yup.string().required(MESSAGES.validation.required),
  price: Yup.number()
    .moreThan(0, 'É obrigatório definir um valor mínimo')
    .required(MESSAGES.validation.required),
  dueDay: Yup.number()
    .min(1, 'O dia deve ser entre 1 e 31')
    .max(31, 'O dia deve ser entre 1 e 31')
    .required(MESSAGES.validation.required),
  interestPercentage: Yup.number()
    .min(0, 'O valor deve ser maior ou igual a 0')
    .max(100, 'O valor deve ser menor ou igual a 100')
    .required(MESSAGES.validation.required),
  finePercentage: Yup.number()
    .min(0, 'O valor deve ser maior ou igual a 0')
    .max(100, 'O valor deve ser menor ou igual a 100')
    .required(MESSAGES.validation.required),
  obs: Yup.string()
    .max(200, 'O campo deve ter menos que 200 caracteres')
    .required(MESSAGES.validation.required),
  code: Yup.string().required(MESSAGES.validation.required),
  adjustmentIndex: Yup.string().required(MESSAGES.validation.required),
  lastAdjustmentAt: Yup.mixed().notRequired()
})

export const contractDiscountSchema = Yup.object().shape({
  type: Yup.string().required(MESSAGES.validation.required),
  valueType: Yup.string().required(MESSAGES.validation.required),
  adjustmentValue: Yup.number()
    .moreThan(0, 'É obrigatório definir um valor mínimo')
    .required(MESSAGES.validation.required),
  reason: Yup.string().required(MESSAGES.validation.required)
})
