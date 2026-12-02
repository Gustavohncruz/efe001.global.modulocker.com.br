import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const MIN_PAGE_TIMEOUT_MS = 5000

const { required, integer, minValue, maxValue } = MESSAGES.validation

const boundedInteger = (min: number, max?: number) => {
  const base = Yup.number()
    .typeError(required)
    .required(required)
    .integer(integer)
    .min(min, minValue(min))
  return max === undefined ? base : base.max(max, maxValue(max))
}

export const scheduledResetSchema = Yup.object({
  hour: boundedInteger(0, 23),
  minute: boundedInteger(0, 59),
  windowMinutes: boundedInteger(0),
})

export const pagesTimeoutSchema = Yup.object({
  pages: Yup.array().of(
    Yup.object({
      page: Yup.string().required(required),
      timeout: boundedInteger(MIN_PAGE_TIMEOUT_MS),
    })
  ),
})
