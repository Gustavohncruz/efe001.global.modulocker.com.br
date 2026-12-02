export type UhuraSyncState =
  | 'NotSynched'
  | 'RunningSynch'
  | 'ScheduledToRetry'
  | 'Synched'
  | 'Exhausted'
  | 'Discarded'

export interface UhuraSyncableParams {
  maxAttempts?: number
  maxConcurrency?: number
  timeoutMs?: number
  historyRetentionDays?: number
  rateLimit?: { max: number; windowMs: number }
  backoff?: {
    type: 'fixed' | 'exponential'
    delayMs: number
    maxDelayMs?: number
    jitter?: boolean
  }
  indeterminate?: { intervalMs: number }
}

export interface UhuraSyncableHandler {
  database: string
  service: string
  enabled: boolean
  discoveredAt: string
  lastSeenAt: string
  group: string | null
  version: number | null
  params: UhuraSyncableParams | null
  hasOnExhausted: boolean
  announcedAt: string | null
  counts: Partial<Record<UhuraSyncState, number>> | null
  total: number | null
}

export interface UhuraSyncablesOverview {
  version: string
  handlers: UhuraSyncableHandler[]
  unavailable: string[]
}
