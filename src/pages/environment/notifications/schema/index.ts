import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import { isRelativeRoute } from '@/helpers/platform-notifications'

export const sendNotificationSchema = Yup.object({
  recipientUserIds: Yup.array()
    .of(Yup.string().required())
    .min(1, MESSAGES.validation.required)
    .max(500, MESSAGES.validation.maxItems(500, 'destinatários')),
  title: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .max(200, MESSAGES.validation.max(200)),
  body: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .max(1000, MESSAGES.validation.max(1000)),
  severity: Yup.string()
    .oneOf(['info', 'success', 'warning', 'error'])
    .required(MESSAGES.validation.required),
  route: Yup.string()
    .trim()
    .test(
      'relative-route',
      MESSAGES.validation.relativeRoute,
      (value) => !value || isRelativeRoute(value)
    )
})
