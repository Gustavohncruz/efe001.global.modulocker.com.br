import * as Yup from 'yup'
import { MESSAGES } from '@/constants/messages'
import type { AlarmCommandAction, PowerAlarmSirenMode } from '../types'

export const seedDeliverySchema = Yup.object({
  unitId: Yup.string().required(MESSAGES.validation.required),
  withResident: Yup.boolean(),
  residentId: Yup.string().when('withResident', {
    is: true,
    then: (schema) => schema.required(MESSAGES.validation.required)
  }),
  flag: Yup.string(),
  port: Yup.number()
    .typeError(MESSAGES.validation.required)
    .required(MESSAGES.validation.required),
  obs: Yup.string(),
  openDoor: Yup.boolean(),
  openToken: Yup.string().when('openDoor', {
    is: true,
    then: (schema) =>
      schema
        .required('Obtenha o token antes de enviar')
        .matches(/^\d{8}$/, 'O token tem 8 dígitos')
  })
})

export const SIREN_SECONDS_MIN = 0.1
export const SIREN_SECONDS_MAX = 65.5
export const SIREN_CYCLES_MIN = 1
export const SIREN_CYCLES_MAX = 65535
export const SCAN_SECONDS_MIN = 5
export const SCAN_SECONDS_MAX = 3600

const sirenSeconds = Yup.number()
  .typeError(MESSAGES.validation.required)
  .required(MESSAGES.validation.required)
  .min(SIREN_SECONDS_MIN, `Mínimo de ${SIREN_SECONDS_MIN.toLocaleString('pt-BR')} s`)
  .max(
    SIREN_SECONDS_MAX,
    `A fonte guarda no máximo ${SIREN_SECONDS_MAX.toLocaleString('pt-BR')} s`
  )

export const alarmParamsSchema = Yup.object({
  inputs: Yup.array().of(
    Yup.object({
      enabled: Yup.boolean().required(),
      mode: Yup.mixed<PowerAlarmSirenMode>()
        .oneOf(['pulse', 'cycle', 'continuous'])
        .required(MESSAGES.validation.required),
      onSeconds: sirenSeconds,
      offSeconds: sirenSeconds,
      cycles: Yup.number()
        .typeError(MESSAGES.validation.required)
        .required(MESSAGES.validation.required)
        .integer('Use um número inteiro')
        .min(SIREN_CYCLES_MIN, `Mínimo de ${SIREN_CYCLES_MIN} toque`)
        .max(SIREN_CYCLES_MAX, `Máximo de ${SIREN_CYCLES_MAX} toques`)
    })
  ),
  scanIntervalSeconds: Yup.number()
    .typeError(MESSAGES.validation.required)
    .required(MESSAGES.validation.required)
    .min(SCAN_SECONDS_MIN, `Mínimo de ${SCAN_SECONDS_MIN} s`)
    .max(SCAN_SECONDS_MAX, `Máximo de ${SCAN_SECONDS_MAX} s`)
})

export const ALARM_COMMAND_MINUTES_MIN = 1
export const ALARM_COMMAND_MINUTES_MAX = 1440
export const ALARM_COMMAND_HOURS_MIN = 1
export const ALARM_COMMAND_CREDITS_MIN = 1
export const ALARM_COMMAND_CREDITS_MAX = 65535

/**
 * @param action ação escolhida no formulário
 * @returns se a ação leva a duração em minutos
 */
export const alarmCommandNeedsMinutes = (action: AlarmCommandAction) =>
  action === 'inhibit-siren' || action === 'disable'

const wholeNumber = () =>
  Yup.number()
    .typeError(MESSAGES.validation.required)
    .required(MESSAGES.validation.required)
    .integer('Informe um número inteiro')

export const alarmCommandSchema = Yup.object({
  action: Yup.string()
    .oneOf(['inhibit-siren', 'disable', 'rearm', 'status'])
    .required(MESSAGES.validation.required),
  minutes: Yup.mixed().when('action', {
    is: alarmCommandNeedsMinutes,
    then: () =>
      wholeNumber()
        .min(ALARM_COMMAND_MINUTES_MIN, `Mínimo de ${ALARM_COMMAND_MINUTES_MIN} minuto`)
        .max(ALARM_COMMAND_MINUTES_MAX, `Máximo de ${ALARM_COMMAND_MINUTES_MAX} minutos`),
    otherwise: (schema) => schema.notRequired()
  }),
  expiresIntervalHours: wholeNumber().min(
    ALARM_COMMAND_HOURS_MIN,
    `Mínimo de ${ALARM_COMMAND_HOURS_MIN} hora`
  ),
  credits: wholeNumber()
    .min(ALARM_COMMAND_CREDITS_MIN, `Mínimo de ${ALARM_COMMAND_CREDITS_MIN} crédito`)
    .max(ALARM_COMMAND_CREDITS_MAX, `Máximo de ${ALARM_COMMAND_CREDITS_MAX} créditos`)
})

export const alarmCommandRecipientSchema = Yup.object({
  name: Yup.string().required(MESSAGES.validation.required),
  phone: Yup.string()
    .required(MESSAGES.validation.required)
    .test(
      'phone-digits',
      'Telefone incompleto',
      (value) => (value ?? '').replace(/\D/g, '').length >= 10
    )
})

export const INSPECTION_OPEN_HOURS_MIN = 1
export const INSPECTION_OPEN_CREDITS_MIN = 1
export const INSPECTION_OPEN_CREDITS_MAX = 65535
export const INSPECTION_GUEST_NAME_MAX_LENGTH = 16

const phoneDigits = (value?: string) =>
  (value ?? '').replace(/\D/g, '').length >= 10

/**
 * @param boxesSelectable `true` quando os boxes são escolhidos no próprio
 *   formulário e por isso precisam de ao menos um selecionado
 */
export const inspectionOpenSchema = (boxesSelectable: boolean) =>
  Yup.object({
    recipientKind: Yup.string()
      .oneOf(['user', 'guest'])
      .required(MESSAGES.validation.required),
    userId: Yup.string().when('recipientKind', {
      is: 'user',
      then: (schema) => schema.required(MESSAGES.validation.required),
      otherwise: (schema) => schema.notRequired()
    }),
    guestName: Yup.string().when('recipientKind', {
      is: 'guest',
      then: (schema) =>
        schema
          .trim()
          .required(MESSAGES.validation.required)
          .max(
            INSPECTION_GUEST_NAME_MAX_LENGTH,
            `Máximo de ${INSPECTION_GUEST_NAME_MAX_LENGTH} caracteres`
          ),
      otherwise: (schema) => schema.notRequired()
    }),
    guestPhone: Yup.string().when('recipientKind', {
      is: 'guest',
      then: (schema) =>
        schema
          .required(MESSAGES.validation.required)
          .test('phone-digits', 'Telefone incompleto', phoneDigits),
      otherwise: (schema) => schema.notRequired()
    }),
    expiresIntervalHours: wholeNumber().min(
      INSPECTION_OPEN_HOURS_MIN,
      `Mínimo de ${INSPECTION_OPEN_HOURS_MIN} hora`
    ),
    credits: wholeNumber()
      .min(
        INSPECTION_OPEN_CREDITS_MIN,
        `Mínimo de ${INSPECTION_OPEN_CREDITS_MIN} crédito`
      )
      .max(
        INSPECTION_OPEN_CREDITS_MAX,
        `Máximo de ${INSPECTION_OPEN_CREDITS_MAX} créditos`
      ),
    tags: boxesSelectable
      ? Yup.array().of(Yup.number()).min(1, 'Selecione ao menos um box')
      : Yup.array().of(Yup.number())
  })

export const DEVICE_UPLOAD_DESCRIPTION_MAX_LENGTH = 1000

export const deviceUploadSchema = Yup.object({
  type: Yup.array()
    .of(Yup.string())
    .min(1, 'Selecione ao menos um item para o backup'),
  description: Yup.string()
    .trim()
    .required(MESSAGES.validation.required)
    .max(
      DEVICE_UPLOAD_DESCRIPTION_MAX_LENGTH,
      MESSAGES.validation.max(DEVICE_UPLOAD_DESCRIPTION_MAX_LENGTH)
    )
})
