/* eslint-disable @typescript-eslint/no-explicit-any */

import type { PaginationInfo } from '@/types/common'

/** Os seis estados da reserva (§6.2 do contrato) */
export type MlswRentState =
  | 'active'
  | 'expired'
  | 'finishedByUser'
  | 'finishedByAdmin'
  | 'tampered'
  | 'doorLeftOpened'

export interface IMlswRent {
  id: string
  deviceId: string
  mlsw?: { id: string; description: string }
  mlswSn: string
  code: string | null
  userDoc: string
  docType: 'short' | 'full'
  box: number
  size: number
  rentState: MlswRentState
  /** Local de instalação em que a reserva aconteceu; o nome sai do cadastro */
  venueId: string | null
  /** momento do fato no equipamento */
  startedAt: string
  finishedAt: string | null
  /** momento em que o trace chegou ao servidor; a diferença pode ser de dias */
  receivedAt: string
}

/**
 * A reserva como a listagem entrega ao card.
 *
 * Os nomes do local e do equipamento vêm resolvidos de fora: o cadastro é
 * carregado uma vez e serve a página inteira, e uma junção por linha numa
 * listagem paginada seria pior negócio que esse mapa.
 */
export interface IMlswRentRow extends IMlswRent {
  venueName?: string
  deviceName?: string
}

export interface IMlswRentStep {
  id: string
  step: string
  at: string
  args: Record<string, any>
  receivedAt: string
}

export interface IMlswRentDetail extends IMlswRent {
  /** Só vem no detalhe — é o que abre o box */
  password: string | null
  steps: IMlswRentStep[]
}

export interface IMlswRentListResponse {
  data: IMlswRent[]
  info: PaginationInfo
}

/** Formatos em que a listagem de reservas é exportada */
export type MlswExportType = 'excel' | 'csv'
