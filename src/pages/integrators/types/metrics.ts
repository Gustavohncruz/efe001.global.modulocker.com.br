/**
 * Tipos do painel de métricas de integradores (ews015, /integrator/metrics).
 *
 * Regra do contrato: **todo indicador do dashboard vem de `/kpis`**. Se um tile
 * novo precisar de um número, o campo nasce em `IIntegratorKpis`, não numa rota
 * nova — endpoint novo obrigaria a repetir o cadastro em tbl_007_endpoints e o
 * vínculo em cada perfil.
 */

export type IntegratorWindow = '24h' | '7d' | '15d' | '30d'

export type IntegratorGranularity = 'minute' | 'hour' | 'day' | 'month'

/** Tipos de registro problemático; espelha ProblemType no backend. */
export type ProblemType =
  | 'callback-failed'
  | 'never-delivered'
  | 'send-error'
  | 'wpp-failed'
  | 'wpp-pending'
  | 'api-error'

export type DeliveryStatusFilter =
  | 'all'
  | 'ok'
  | 'problem'
  | 'never-delivered'
  | 'send-error'
  | 'wpp-failed'
  | 'wpp-pending'

export type FailureSource = 'outbound' | 'inbound' | 'all'

/** Indicador na janela vigente e na janela imediatamente anterior. */
export interface IKpiPair {
  current: number
  previous: number
}

/** Composição dos registros problemáticos por tipo de falha. */
export interface IProblemBreakdown {
  callbackFailed: IKpiPair
  neverDelivered: IKpiPair
  sendError: IKpiPair
  wppFailed: IKpiPair
  wppPending: IKpiPair
  apiError: IKpiPair
}

export interface IIntegratorKpis {
  window: IntegratorWindow
  range: { from: string; to: string }
  previousRange: { from: string; to: string }
  /** Idade mínima para um registro sem entrega contar como problema. */
  problemAgeMinutes: number
  kpis: {
    activeIntegrators: IKpiPair
    totalIntegrators: number
    totalCallbacks: IKpiPair
    successfulCallbacks: IKpiPair
    failedCallbacks: IKpiPair
    successRatePercent: IKpiPair
    totalDeliveries: IKpiPair
    whatsappTotal: IKpiPair
    whatsappDelivered: IKpiPair
    whatsappFailedOrBlocked: IKpiPair
    whatsappPending: IKpiPair
    apiRequests: IKpiPair
    apiRatePerMinute: IKpiPair
    apiPeakPerMinute: IKpiPair
    apiErrors: IKpiPair
    apiErrors4xx: IKpiPair
    apiErrors5xx: IKpiPair
    apiLatencyP95Ms: IKpiPair
    problemRecords: IKpiPair
    problemBreakdown: IProblemBreakdown
  }
}

export interface IIntegratorSummary {
  id: number
  uuid: string
  name: string
  email: string | null
  phone: string | null
  callbackUrl: string | null
  totalCallbacks: number
  successCount: number
  failureCount: number
  successRatePercent: number
  lastCallbackAt: string | null
  /** Teve callback aceito na janela — não confundir com cadastro ativo. */
  isActive: boolean
  deliveryCount: number
  problemCount: number
  apiRequests: number
  apiErrors: number
  apiRatePerMinute: number
  apiLatencyP95Ms: number
  lastApiRequestAt: string | null
}

export interface ITimelinePoint {
  timestamp: string
  totalCallbacks: number
  successCount: number
  failureCount: number
  totalDeliveries: number
  whatsappSent: number
}

export interface IDeliveryRow {
  id?: number
  uuid?: string
  date: string
  integratorId: number
  integratorName: string
  modulocker: string
  condoname: string
  username: string
  operation: string
  sended: boolean
  errorOnSend: boolean
  sendedAt: string | null
  timestamp: string
  problemTypes: ProblemType[]
}

export interface IFailureRow {
  id: number
  notifyId: number | null
  transactionUuid?: string
  integratorId?: number
  integratorName?: string
  url: string
  resCode: number
  resBody: unknown
  reqBody: unknown
  timestamp: string
  source?: FailureSource
  method?: string
  latencyMs?: number
}

export interface INotificationDetail {
  notification: {
    id: number
    uuid: string
    transaction: string
    transactionId: number | null
    integratorId: number | null
    integratorName: string | null
    modulocker: string
    user: string
    operation: string
    box: number
    size: string
    sended: boolean
    errorOnSend: boolean
    sendedAt: string | null
    timestamp: string | null
    condoname: string
    username: string
    whatsAppSenderRunning: boolean
    whatsAppResult: boolean | null
    whatsAppCounter?: number
    [key: string]: unknown
  }
  attempts: IFailureRow[]
}

export interface ICondoWhatsappRow {
  id: number
  uuid: string
  modulocker: string
  condominio: string
  description: string
  inactive: boolean
  totalNotifications: number
  deliveredCount: number
  blockedOrFailedCount: number
  statusSummary: {
    success: number
    blocklist: number
    condoInactive: number
    noTicket: number
    failed: number
    otherOrPending: number
    notApplicable: number
  }
}
