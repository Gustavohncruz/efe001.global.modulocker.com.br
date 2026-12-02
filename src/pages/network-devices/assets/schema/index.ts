import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const assetSchema = Yup.object().shape({
  kind: Yup.string().required(MESSAGES.validation.required),
  brand: Yup.string().trim().max(64).nullable(),
  model: Yup.string().trim().max(64).nullable(),
  assetTag: Yup.string().trim().max(64).nullable(),
  serialNumber: Yup.string().trim().max(64).nullable(),
  status: Yup.string().nullable(),
  notes: Yup.string().trim().max(250).nullable()
})
