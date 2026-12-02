export type DeliveryInboxState = 'exhausted' | 'retrying' | 'permanent'

export interface DeliveryInboxExhaustedRow {
  inboxId: string
  deliveryId: string
  condominio: string | null
  modulocker: string | null
  serialNumber: string
  createdAt: string
  box: number | null
  destinatario: string | null
  attempts: number
  exhaustedAt: string
  lastError: string | null
  state?: DeliveryInboxState
  retriggerable?: boolean
  stateReason?: string | null
}

export interface DeliveryInboxExhaustedPage {
  total: number
  offset: number
  limit: number
  items: DeliveryInboxExhaustedRow[]
}

export interface RetriggerResult {
  id: string
  success: boolean
  message: string | null
}

export interface DeliveryInboxSummaryDay {
  day: string
  attempts: number
}

export interface DeliveryInboxSummaryReason {
  reason: string
  deliveries: number
}

export interface DeliveryInboxSummaryDevice {
  serialNumber: string
  condominio: string | null
  modulocker: string | null
  deliveries: number
  attempts: number
  lastFailureAt: string
  lastReason: string | null
}

export interface DeliveryInboxSummary {
  days: number
  failed: number
  permanent: number
  retrying: number
  exhausted: number
  failedAttempts: number
  perDay: DeliveryInboxSummaryDay[]
  reasons: DeliveryInboxSummaryReason[]
  devices: DeliveryInboxSummaryDevice[]
}

export type ResidentOutboxState =
  | 'rejected'
  | 'rejected-duplicate'
  | 'notify-exhausted'
  | 'notified-unacked'
  | 'waiting'

export interface ResidentOutboxFailedRow {
  outboxId: string
  condominio: string | null
  modulocker: string | null
  serialNumber: string
  comando: string
  usuario: string | null
  residentId: string
  createdAt: string
  erro: string | null
  tentativas: number
  state?: ResidentOutboxState
  retriggerable?: boolean
  stateReason?: string | null
}

export interface ResidentOutboxFailedPage {
  total: number
  offset: number
  limit: number
  items: ResidentOutboxFailedRow[]
}

export type SyncTimelineSource = 'delivery' | 'resident'

export interface SyncTimelineEvent {
  at: string
  kind: string
  title: string
  success: boolean
  durationMs: number | null
  message: string | null
  source: string
  detail: unknown
}

export interface SyncTimeline {
  id: string
  events: SyncTimelineEvent[]
}
