/**
 * O retrato do barramento (`GET uhura`, ews038) e as respostas das ações. É o
 * contrato do painel da Dextro, de onde a tela veio; aqui RPC, fluxo, erros e
 * os indicadores do SDK chegam com `available: false` (sem VictoriaMetrics nem
 * Loki), e `null` em número quer dizer "sem fonte", nunca zero.
 */

export type StationHealth = 'ok' | 'idle' | 'backlog' | 'unreachable'

export interface UhuraStationRow {
  name: string
  database: string
  deployment: string
  health: StationHealth
  outboxPending: number | null
  outboxPublished: number | null
  inboxTotal: number | null
  domains: number
  detail: string | null
  version: string | null
  relayPaused: boolean | null
  oldestPendingAt: string | null
  restarts30m: number | null
}

export interface UhuraDomainRow {
  station: string
  domain: string
  group?: string
  main: number
  parking: number
}

export type UhuraSeverity = 'critical' | 'warning' | 'info'

export interface UhuraProblem {
  id: string
  severity: UhuraSeverity
  title: string
  detail: string
  link: { page: string; params: Record<string, string> }
}

export interface UhuraMatrixRow {
  domain: string
  group: string
  queue: string
  ready: number | null
  unacked: number | null
  consumers: number | null
  parking: number
  paused: boolean | null
  bound: boolean | null
  stations: string[]
}

export interface UhuraLegacyQueue {
  domain: string
  queue: string
  messages: number | null
  consumers: number | null
  stations: string[]
}

export interface UhuraRpcRow {
  side: 'cliente' | 'device'
  domain: string | null
  method: string
  ratePerSec: number
  errorRatio: number | null
  p95Ms: number | null
  calls24h: number
}

export type UhuraPoint = [number, number]

export interface UhuraFlowSeries {
  publish: UhuraPoint[]
  deliver: UhuraPoint[]
  confirm: UhuraPoint[]
  deadLettered: UhuraPoint[]
}

export type UhuraErrorKind =
  | 'processamento'
  | 'nack'
  | 'sem-grupo'
  | 'timeout'
  | 'reconexao'
  | 'outro'

export interface UhuraErrorLine {
  at: string
  namespace: string
  container: string
  pod: string | null
  kind: UhuraErrorKind
  message: string
}

export type UhuraSourceState = 'ok' | 'parcial' | 'indisponivel'

export interface UhuraLagRow {
  domain: string
  group: string
  p95Seconds: number
}

export interface UhuraKpis {
  available: boolean
  consumerLagP95Seconds: number | null
  consumerLag: UhuraLagRow[]
  handlerFailures24h: number | null
  rpcTimeouts24h: number | null
  amqpReconnects24h: number | null
  unroutable24h: number | null
}

export interface UhuraSnapshot {
  stations: UhuraStationRow[]
  domains: UhuraDomainRow[]
  totals: {
    stations: number
    reachable: number
    outboxPending: number
    outboxPublished: number
    inboxTotal: number
    parking: number
    problems: { critical: number; warning: number; info: number }
  }
  problems: UhuraProblem[]
  matrix: UhuraMatrixRow[]
  legacy: UhuraLegacyQueue[]
  rpc: { available: boolean; rows: UhuraRpcRow[] }
  flow: { available: boolean; stepSeconds: number; series: UhuraFlowSeries }
  errors: { available: boolean; windowSeconds: number; lines: UhuraErrorLine[] }
  kpis?: UhuraKpis
  sources: {
    stations: UhuraSourceState
    metrics: UhuraSourceState
    logs: UhuraSourceState
  }
  collectedAt: string
}

export interface UhuraParkedMessage {
  id: string | null
  routingKey: string
  exchange: string
  envelope: Record<string, unknown> | null
  raw: string | null
  xDeath: Array<Record<string, unknown>>
  reason: string | null
  firstDeathQueue: string | null
  firstDeathAt: string | null
  deaths: number
  headers: Record<string, unknown>
}

export interface UhuraParkingPeek {
  domain: string
  group: string
  total: number
  scanned: number
  unscanned: number
  limit: number
  messages: UhuraParkedMessage[]
}

export interface UhuraPendingRow {
  id: number
  domain: string
  event: string
  partitionkey: string | null
  createdAt: string
  envelope: unknown
}

export interface UhuraOutboxPending {
  limit: number
  items: UhuraPendingRow[]
}

/** Toda ação responde a station que atendeu e o que ela devolveu. */
export interface UhuraStationReply<T> {
  station: string
  requestedVia?: string
  result: T
}

export interface UhuraParkingMoved {
  scanned?: number
  replayed: number
  dropped: number
  discarded: number
  kept: number
  unscanned?: number
  notFound?: string[]
}

export interface UhuraRepublished {
  reset: number
  kicked: boolean
  relayPaused: boolean
}

export interface UhuraOutboxDiscarded {
  id: number
  discarded: boolean
}

export interface UhuraPurged {
  purged: number
}

export interface UhuraRetired {
  queueFound: boolean
  parkingFound: boolean
  requeued: number
  requeuedParking: number
  dropped: number
}

export interface UhuraRelayState {
  relayPaused: boolean
}

export type UhuraSelection<T> = { ids: T[] } | { all: true }

export type UhuraRetireMode = 'republish' | 'drop'
