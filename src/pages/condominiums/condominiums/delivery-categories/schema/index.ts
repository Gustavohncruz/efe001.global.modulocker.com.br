import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

const { validation } = MESSAGES

export const deliveryCategorySchema = Yup.object().shape({
  name: Yup.string().trim().required(validation.required).max(120, validation.max(120)),
  referenceKind: Yup.string().required(validation.required),
  referenceFields: Yup.array()
    .of(
      Yup.object().shape({
        label: Yup.string().max(60, validation.max(60)),
        kind: Yup.string().required(validation.required),
        prefix: Yup.string().max(10, validation.max(10))
      })
    )
    .min(1, validation.required)
})

export const condoPolicySchema = Yup.object().shape({
  name: Yup.string().trim().required(validation.required).max(120, validation.max(120))
})

export const preRegisterUnitsSchema = Yup.object().shape({
  parentId: Yup.string().required(validation.required),
  text: Yup.string().trim().required(validation.required),
  unitState: Yup.string().required(validation.required),
  reason: Yup.string().trim().required(validation.required).max(500, validation.max(500))
})
