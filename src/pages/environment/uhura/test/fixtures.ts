import type {
  UhuraMatrixRow,
  UhuraSnapshot,
  UhuraStationRow
} from '@/pages/environment/types'

export const NOW = new Date('2026-10-09T12:00:00Z').getTime()

export const station = (
  over: Partial<UhuraStationRow> = {}
): UhuraStationRow => ({
  name: 'ews003',
  database: 'ews003',
  deployment: 'uhura-station-ews003',
  health: 'ok',
  outboxPending: 0,
  outboxPublished: 120,
  inboxTotal: 0,
  domains: 2,
  detail: null,
  version: '0.6.0',
  relayPaused: false,
  oldestPendingAt: null,
  restarts30m: null,
  ...over
})

export const matrixRow = (
  over: Partial<UhuraMatrixRow> = {}
): UhuraMatrixRow => ({
  domain: 'notification.inapp',
  group: 'ews003',
  queue: 'uhura.notification.inapp.ews003.q',
  ready: 0,
  unacked: 0,
  consumers: 1,
  parking: 0,
  paused: false,
  bound: true,
  stations: ['ews003'],
  ...over
})

/** O retrato como o ews038 entrega hoje: sem métricas nem logs. */
export const snapshot = (over: Partial<UhuraSnapshot> = {}): UhuraSnapshot => ({
  stations: [station()],
  domains: [],
  totals: {
    stations: 1,
    reachable: 1,
    outboxPending: 0,
    outboxPublished: 120,
    inboxTotal: 0,
    parking: 0,
    problems: { critical: 0, warning: 0, info: 0 }
  },
  problems: [],
  matrix: [matrixRow()],
  legacy: [],
  rpc: { available: false, rows: [] },
  flow: {
    available: false,
    stepSeconds: 300,
    series: { publish: [], deliver: [], confirm: [], deadLettered: [] }
  },
  errors: { available: false, windowSeconds: 3600, lines: [] },
  kpis: {
    available: false,
    consumerLagP95Seconds: null,
    consumerLag: [],
    handlerFailures24h: null,
    rpcTimeouts24h: null,
    amqpReconnects24h: null,
    unroutable24h: null
  },
  sources: { stations: 'ok', metrics: 'indisponivel', logs: 'indisponivel' },
  collectedAt: new Date(NOW).toISOString(),
  ...over
})
