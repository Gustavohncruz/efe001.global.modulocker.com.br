

import type { KeyValue } from "@/types/common"

export type CurrentView =
  | 'Settings'
  | 'DraftSettings'
  | 'ResetApp'
  | 'BoxNormalize'
  | 'NetAdaptStat'
  | 'QuerySQL'
  | 'CopyTable'
  | 'ListDB'
  | 'Clone'
  | 'NetworkMenu'
  | 'SettingsMenu'
  | 'ModulockerMenu'
  | 'AccessCode'
  | 'CarrierData'
  | 'CarrierReset'
  | 'CarrierConnection'
  | 'ConnectionDetails'
  | 'AndroidReset'
  | 'ActiveTransactionList'
  | 'TerminateTransactionList'
  | 'UpdateVersion'
  | 'FinishConnection'
  | 'BlockRabbitUser'
  | 'CreateRabbitUser'
  | 'RestoreBoxes'
  | 'SyncDevices'
  | 'ApplicationLogs'
  | 'StopLogs'
  | 'Shell'

/**
 * Resposta do POST /actions/call/shell (device Qt legado).
 *
 * O device junta saída normal e erro num `output` só — não há stdout/stderr
 * separados. Quem diz se deu certo é o `exitCode`.
 */
export interface IShellCommandResult {
  command: string
  output: string
  exitCode: number
  errorCode: number
  error: string
  at: string
}

export interface IShellCommandPayload {
  serialNumber: string
  command: string
}

export interface IDraftSettingsMetaData {
  beauty: string
  description: string
  enumValues: string[]
  type: string
}

export interface IDraftSettings {
  result: string
  idx: number
  payload: {
    settings: KeyValue[]
    metadata?: {
      [key: string]: IDraftSettingsMetaData
    }
  }
}

export interface IPostDraftSettings {
  modulocker: string
  settings: KeyValue[]
}

export interface IPostNetAdaptStat {
  modulocker: string
}

export interface INormalizeBoxes {
  serialNumber: string
  boxes: number[]
}

export interface IExecSQL {
  modulocker: string
  query: string
}

interface DbFile {
  fileUrl: string
  uploadedAt: string
}

export interface IDbList {
  files: DbFile[]
}

export type PutSimCard = {
  serialNumber: string
  simCard: string
  technology: string
  carrier: string
}

export interface IConnDetailsResponse {
  id: string
  createdAt: string
  serialNumber: string
  mlId: string
  isConnected: boolean
  upload: boolean
  download: boolean
}

export interface IConnectionLogResponse {
  id: string
  createdAt: string
  serialNumber: string
  mlId: string
  isConnected: boolean
  upload: boolean
  download: boolean
}

export interface ITransactionsResponse {
  complementos: string
  data_conclusao: string
  data_criacao: string
  data_retirada: string
  destinatario: string
  expiresat: string
  hash: string
  id_transaction: string
  numero_box: number
  status: string
  tamanho_box: string
  telefone: string
}

export interface ITerminateTransactions {
  serialNumber: string
  transactions: string[]
}

export const EnumDevice = {
  mlCondoLegacy: 'Condomínio Legado'
} as const

export interface IApkList {
  id: string
  uploadedAt: string
  info: string
  version: string
  deviceType: keyof typeof EnumDevice
  originalFileName: string
  file: string
}

type UpdateApkAction = {
  tid: number
  action: number
  args: {
    mode: number
    datetime: string
    httpserver: {
      url: string
      filename: string
    }
  }
}

export interface IDataApkUpdate {
  serialNumber: string
  data: UpdateApkAction
}

/**
 * Resposta do GET /simcard/connstatus/:serialNumber.
 *
 * As chaves variam conforme a operadora/tecnologia do chip — o backend devolve
 * o diagnóstico cru do modem, então a tela renderiza par a par sem assumir um
 * conjunto fixo de campos.
 */
export type ISimCardConnStatus = Record<
  string,
  string | number | boolean | null
>

/** Resposta do POST /cahtaticketraw/tecnico — conteúdo cru codificado no QR Code. */
export interface ITechnicalTicket {
  ticket: string
}
export interface IInspectionOpenGuest {
  name: string
  phone: string
}

export interface IInspectionOpenPayload {
  serialNumber: string
  tag: number
  expiresIntervalHours: number
  guest: IInspectionOpenGuest
}

export interface IInspectionOpenResponse {
  ticket: string
  serialNumber: string
  expiresAt: string
}

export interface IInspectionOpenWhatsappPayload extends IInspectionOpenPayload {
  name: string
  phone: string
}

export interface IInspectionOpenWhatsappResponse {
  serialNumber: string
  expiresAt: string
}

export interface IInspectionOpenForm {
  guestName: string
  guestPhone: string
  tag: number | ''
  expiresIntervalHours: number | ''
}
