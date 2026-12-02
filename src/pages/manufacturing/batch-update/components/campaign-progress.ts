import type { ProgressStatus } from '@/components/common'
import {
  CampaignState,
  type ICampaign,
  type ICampaignTarget
} from '../../types'

export interface CampaignProgress {
  percent: number
  failedPercent: number
  status: ProgressStatus
  running: boolean
  label: string
}

export const targetError = (target: ICampaignTarget) =>
  target.deviceErrorMessage || target.errorMessage

export const isTargetFailed = (target: ICampaignTarget) =>
  Boolean(targetError(target)) && !target.applied

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)))

/**
 * @param campaign campanha; `targets` só vem no detalhe (GET by id)
 * @returns fatia concluída, fatia com falha, tom e rótulo da barra — com os
 * alvos em mãos as fatias são a contagem aplicados/falhos; sem eles, o
 * `progressPercent` que o backend já agrega
 */
export const campaignProgress = (campaign?: ICampaign): CampaignProgress => {
  const targets = campaign?.targets ?? []

  if (targets.length) {
    const applied = targets.filter((target) => target.applied).length
    const failed = targets.filter(isTargetFailed).length

    return {
      percent: clamp((applied / targets.length) * 100),
      failedPercent: clamp((failed / targets.length) * 100),
      status:
        applied === targets.length ? 'success' : failed ? 'error' : 'primary',
      running: applied + failed < targets.length,
      label: `${applied}/${targets.length}`
    }
  }

  const percent = clamp(campaign?.progressPercent ?? 0)

  switch (campaign?.campaignState) {
    case CampaignState.success:
      return {
        percent: 100,
        failedPercent: 0,
        status: 'success',
        running: false,
        label: 'Concluída'
      }
    case CampaignState.errorOnAtLeastOne:
      return {
        percent,
        failedPercent: 100 - percent,
        status: 'error',
        running: false,
        label: 'Com falhas'
      }
    case CampaignState.inProgress:
      return {
        percent,
        failedPercent: 0,
        status: 'primary',
        running: true,
        label: 'Em andamento'
      }
    default:
      return {
        percent: 0,
        failedPercent: 0,
        status: 'default',
        running: false,
        label: 'Não iniciada'
      }
  }
}
