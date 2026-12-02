/**
 * Tipos do read-model wpp-insights (ews003). Espelham o `serialize()` do
 * backend: campos nulos são REMOVIDOS do payload, por isso quase tudo aqui é
 * opcional.
 */

export type WppKpiWindow = '24h' | '7d' | '15d' | '30d'

/** Indicador na janela vigente e na janela imediatamente anterior. */
export interface IWppKpiPair {
  current: number
  previous: number
}

export interface IWppKpiFreshness {
  lastRunAt: string | null
  projectedUntil: string | null
  lagSeconds: number | null
  backfillDone: boolean
}

export interface IWppErrorFamilySlice extends IWppKpiPair {
  family: string
}

export interface IWppErrorCodeSlice {
  code: number
  family: string
  count: number
}

export interface IWppKpis {
  window: WppKpiWindow
  range: { from: string; to: string }
  previousRange: { from: string; to: string }
  freshness: IWppKpiFreshness
  kpis: {
    messages: IWppKpiPair
    sent: IWppKpiPair
    attemptsAccepted: IWppKpiPair
    attemptsRejected: IWppKpiPair
    delivered: IWppKpiPair
    notReceived: IWppKpiPair
    read: IWppKpiPair
    invalidNumber: IWppKpiPair
    formatError: IWppKpiPair
    sendError: IWppKpiPair
    noConfirmation: IWppKpiPair
    deliveryTrailDivergence: IWppKpiPair
  }
  breakdown: {
    byErrorFamily: IWppErrorFamilySlice[]
    byErrorCode: IWppErrorCodeSlice[]
  }
}

export interface IWppMessage {
  id: string
  messageId: string
  messageCreatedAt: string
  to: string
  senderFrom?: string
  formatter: string
  templateId?: string
  source: string
  internalStatus: string
  sentStatus?: string
  effectiveStatus?: string
  deliveredAt?: string
  readAt?: string
  firstSentAt?: string
  attemptCount: number
  resent: boolean
  lastErrorCode?: string
  lastErrorFamily?: string
  deliveryId?: string
  transactionId?: string
  condoId?: string
  unitId?: string
  operationCode?: string
  correlationSource: string
  projectedAt: string
  createdAt: string
  updatedAt: string
}

/** Uma tentativa de envio no rastro (tbl_028 agregada por marcos). */
export interface IWppTrailAttempt {
  attemptNumber: number
  twilioSid: string | null
  from: string | null
  acceptedByTwilio: boolean
  sentStatus: string | null
  reconciledStatus: string | null
  effectiveStatus: string | null
  statusSource: string
  errorCode: string | null
  errorFamily: string | null
  errorDescription: string | null
  createdAt: string
  deliveredAt: string | null
  readAt: string | null
  firstHookAt: string | null
  lastHookAt: string | null
  hookCount: number
}

export interface IWppMessageDetail extends IWppMessage {
  errorDescription?: string | null
  trail: IWppTrailAttempt[]
}
