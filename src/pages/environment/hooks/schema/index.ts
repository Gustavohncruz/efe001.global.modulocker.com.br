import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

const whenQueue = (schema: Yup.StringSchema) =>
  schema.when('sendToQueue', {
    is: true,
    then: (required) => required.required(MESSAGES.validation.required)
  })

export const hookRouteSchema = Yup.object({
  arg: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .max(256, MESSAGES.validation.max(256))
    .matches(/^[a-zA-Z0-9_-]+$/, 'Use só letras, números, "-" e "_"'),
  sendToQueue: Yup.boolean(),
  exchange: whenQueue(
    Yup.string().trim().max(256, MESSAGES.validation.max(256))
  ),
  routingKey: whenQueue(
    Yup.string().trim().max(256, MESSAGES.validation.max(256))
  ),
  queue: Yup.string().trim().max(256, MESSAGES.validation.max(256)),
  useHeader: Yup.boolean(),
  headerName: Yup.string()
    .trim()
    .max(128, MESSAGES.validation.max(128))
    .when('useHeader', {
      is: true,
      then: (required) => required.required(MESSAGES.validation.required)
    }),
  headerValue: Yup.string().max(512, MESSAGES.validation.max(512))
})
