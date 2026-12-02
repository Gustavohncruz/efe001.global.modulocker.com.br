import dayjs from 'dayjs'
import type { IContractPayload } from '../../types'

/** Monta o FormData do contrato (POST/PUT), espelhando o payload do legado. */
export const buildContractFormData = (values: IContractPayload): FormData => {
  const {
    condominium,
    startAt,
    activatedAt,
    freeTrial,
    freeTrialStartAt,
    freeTrialFinishAt,
    lastAdjustmentAt,
    attachments,
    ...rest
  } = values

  const [condoId, condoName] = (condominium ?? '').split('/')

  const toIso = (value?: unknown) =>
    value ? dayjs(value as string | Date).format() : undefined

  const payload: Record<string, unknown> = {
    ...rest,
    condoId,
    condoName,
    freeTrial,
    startAt: toIso(startAt),
    activatedAt: toIso(activatedAt),
    lastAdjustmentAt: toIso(lastAdjustmentAt),
    ...(freeTrial && {
      freeTrialStartAt: toIso(freeTrialStartAt),
      freeTrialFinishAt: toIso(freeTrialFinishAt)
    })
  }

  // endAt é calculado no backend a partir de startAt + duração.
  delete payload.endAt

  const formData = new FormData()
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value))
    }
  })
  attachments?.forEach((file) => formData.append('attachments', file))

  return formData
}
