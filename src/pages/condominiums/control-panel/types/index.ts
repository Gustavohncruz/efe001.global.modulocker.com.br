/* Tipos do status do modulocker (painel de controle) — porta o essencial do
   legado: /queue-status/devices/:serial e /mqtt/system-status-read. */

import type { PaginationInfo } from '@/types/common'

export interface IGetStatusBoxes {
  alive: boolean
  blocked: boolean
  businessState: string
  delivery?: {
    code: string
    deliveredAt: string
    id: string
  }
  doorAlarm: boolean
  doorClosed: boolean
  enrolled: boolean
  rxCounter: number
  size: 'P' | 'M' | 'G' | 'GG' | 'XG'
  slot: number
  tag: number
  tampered: boolean
  tamperInput: boolean
  txCounter: number
}

/** Um box achatado para exibição no grid, com o número do módulo a que pertence. */
export interface IBoxRow extends IGetStatusBoxes {
  module: number
}

export interface IGetStatusModules {
  alive: boolean
  boxCount: number
  boxes: IGetStatusBoxes[]
  enrolled: boolean
  rxCounter: number
  slot: number
  txCounter: number
  uptime: number
}

/* Seções de informação do dispositivo exibidas nos painéis (accordion). Os
   campos são renderizados genericamente pelo KeyValueGrid; tipamos como
   registros indexáveis para tolerar variações de firmware. */
export type IDeviceInfoSection = Record<string, unknown>

export interface IGetDevicesResponse {
  id: string
  serialNumber: string
  payload: {
    android?: IDeviceInfoSection
    boxes: {
      aliveBoxes: number
      aliveModules: number
      controllerOffset: number
      doorAlarmCount: number
      enrolledBoxes: number
      inAlarm: boolean
      moduleCount: number
      tamperAlarmCount: number
      totalBoxes: number
      modules: IGetStatusModules[]
    }
    camera?: IDeviceInfoSection
    clock: {
      timestamp: string
      'ntp-server'?: string
      'ntp-last-update'?: string
    }
    controller?: IDeviceInfoSection
    info?: IDeviceInfoSection
    power?: IDeviceInfoSection
    temperature?: IDeviceInfoSection
    uptime: number
    version: string
  }
  fetchedAt: string
  ok: boolean
  error: unknown | null
}

export type IDeviceStatusPayload = IGetDevicesResponse['payload']

export interface IProcedureStatusResponse {
  code: string
  procedure: string
  response?: IDeviceStatusPayload
  error?: unknown
}

export interface IDeviceStatusQueueResponse {
  deviceId: string
  status: IGetDevicesResponse
  ageSeconds: number
  stale: boolean
  refreshTriggered: boolean
  throttled: boolean
}

export interface IGetStatusPayload {
  serialNumber: string
  fetchedAt?: string
}

/** Uma amostra do histórico de status enfileirado do dispositivo. */
export interface IDeviceHistory {
  id: string
  fetchedAt: string
  ok: boolean
  error: unknown | null
}

export interface IDeviceHistoryResponse {
  info: PaginationInfo
  data: IDeviceHistory[]
}

/** Corpo do pedido de normalização (restore) de boxes por tag. */
export interface IDeviceDriverRestore {
  serialNumber: string
  tags: number[]
}

/** Corpo do pedido de bloqueio/desbloqueio de boxes por tag. */
export interface IDeviceBlockUnblock {
  serialNumber: string
  toBlock: number[]
  toUnBlock: number[]
}

/** Contagem de boxes por situação, exibida nos cards do painel. */
export interface IBoxesInfo {
  totalBoxes: number
  availableBoxes: number
  unavailableBoxes: number
  inMaintenance: number
  aliveBoxes?: number
}

/** Ação em lote do grid que muda o estado do box no dispositivo. */
export type PendingKind = 'block' | 'unblock' | 'normalize' | 'cancel'

/**
 * Fase do acompanhamento de uma ação no box:
 * - `running`: a chamada HTTP está em andamento;
 * - `pending`: o dispositivo aceitou, falta uma leitura de status que mostre o
 *   estado esperado;
 * - `failed`: a chamada falhou ou o dispositivo recusou aquele box;
 * - `unconfirmed`: passou do teto sem leitura que confirmasse.
 */
export type PendingPhase = 'running' | 'pending' | 'failed' | 'unconfirmed'

export interface IPendingOperation {
  serialNumber: string
  tag: number
  kind: PendingKind
  /** Instante (ms) em que a ação foi disparada. */
  startedAt: number
  phase: PendingPhase
  /** Mensagem devolvida quando a fase é `failed`. */
  message?: string
}

/** Desfecho da chamada para um box: aceito, ou recusado com a mensagem. */
export interface IPendingOutcome {
  tag: number
  ok: boolean
  message?: string
}
