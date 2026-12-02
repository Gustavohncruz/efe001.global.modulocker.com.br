import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { uiSettingsSchema } from '@/helpers/ui-settings'

export const resourceSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .max(64, MESSAGES.validation.max(64))
    .required(MESSAGES.validation.required),
  description: Yup.string()
    .trim()
    .max(200, MESSAGES.validation.max(200))
    .required(MESSAGES.validation.required),
  uiSettings: uiSettingsSchema()
})
