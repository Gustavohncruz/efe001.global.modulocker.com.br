import type {
  UhuraParkedMessage,
  UhuraPendingRow
} from '@/pages/environment/types'
import { age, deathStamp } from './format'

/**
 * Mensagem do parking ou do outbox como a tabela mostra: id, selo, campos, a
 * linha do motivo e o envelope (resumido; inteiro ao expandir).
 */
export interface MessageView {
  key: string
  /** O id que a ação manda de volta (`ids` do parking; `id` numérico do outbox). */
  selectId: string
  title: string
  badge: string
  event: string
  partitionKey: string
  /** "1ª morte" no parking, "criado há" no outbox. */
  when: string
  reason: string | null
  compact: string
  full: string
  domain: string
}

const str = (value: unknown): string | null =>
  typeof value === 'string' && value ? value : null

const pick = (
  source: Record<string, unknown> | null | undefined,
  ...keys: string[]
) => {
  for (const key of keys) {
    const value = str(source?.[key])
    if (value) return value
  }
  return null
}

const payloadOf = (
  envelope: Record<string, unknown> | null,
  raw: string | null
): unknown => (envelope ? (envelope.payload ?? envelope.data ?? envelope) : raw)

export const parkedView = (
  message: UhuraParkedMessage,
  index: number
): MessageView => {
  const envelope = message.envelope
  const payload = payloadOf(envelope, message.raw)
  const full = {
    id: message.id,
    routingKey: message.routingKey,
    exchange: message.exchange,
    headers: message.headers,
    envelope: envelope ?? undefined,
    raw: message.raw ?? undefined
  }
  return {
    key: message.id ?? `sem-id-${index}`,
    selectId: message.id ?? '',
    title: message.id ?? '(mensagem sem id)',
    badge: `${message.deaths}× ${message.reason ?? 'morta'}`,
    event:
      pick(envelope, 'event', 'type') ??
      str(message.headers['uhura-event']) ??
      message.routingKey,
    partitionKey:
      pick(envelope, 'partitionKey', 'partitionkey') ??
      str(message.headers['uhura-partitionkey']) ??
      '-',
    when: deathStamp(message.firstDeathAt),
    reason:
      pick(envelope, 'error', 'lastError') ??
      str(message.headers['x-exception-message']) ??
      str(message.headers['uhura-error']),
    compact: typeof payload === 'string' ? payload : JSON.stringify(payload),
    full: JSON.stringify(full, null, 2),
    domain: message.routingKey
  }
}

export const pendingView = (row: UhuraPendingRow, now: number): MessageView => {
  const envelope =
    row.envelope && typeof row.envelope === 'object'
      ? (row.envelope as Record<string, unknown>)
      : null
  const payload = payloadOf(
    envelope,
    typeof row.envelope === 'string' ? row.envelope : null
  )
  return {
    key: String(row.id),
    selectId: String(row.id),
    title: pick(envelope, 'id', 'messageId') ?? `#${row.id}`,
    badge: `#${row.id}`,
    event: row.event,
    partitionKey: row.partitionkey ?? '-',
    when: age(row.createdAt, now) ?? '-',
    reason: null,
    compact: typeof payload === 'string' ? payload : JSON.stringify(payload),
    full: JSON.stringify(row.envelope, null, 2),
    domain: row.domain
  }
}
