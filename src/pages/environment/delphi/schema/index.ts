import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'

export const RESTART_REASON_MIN = 5
export const RESTART_REASON_MAX = 300

export const restartSchema = Yup.object({
  reason: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .min(RESTART_REASON_MIN, MESSAGES.validation.min(RESTART_REASON_MIN))
    .max(RESTART_REASON_MAX, MESSAGES.validation.max(RESTART_REASON_MAX))
})

export const INSTALL_REASON_MIN = 5
export const INSTALL_REASON_MAX = 300

export const installSchema = Yup.object({
  strategy: Yup.string().oneOf(['rollout', 'deploy']).required(),
  reason: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .min(INSTALL_REASON_MIN, MESSAGES.validation.min(INSTALL_REASON_MIN))
    .max(INSTALL_REASON_MAX, MESSAGES.validation.max(INSTALL_REASON_MAX))
})
