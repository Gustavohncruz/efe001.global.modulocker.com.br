import type {
  IModemResetPulse,
  IModemResetPulseResponse
} from '@/pages/network-devices/types'

/**
 * @param raw último pulso como a API devolve; vazio quando o backend responde 204
 * @returns o pulso com os nomes do módulo, com `null` no que a API não trouxe
 */
export const toModemResetPulse = (
  raw?: Partial<IModemResetPulseResponse> | null
): IModemResetPulse => ({
  status: raw?.status ?? null,
  requestedAt: raw?.requested_at ?? null,
  startedAt: raw?.started_at ?? null,
  endedAt: raw?.ended_at ?? null,
  durationSeconds: raw?.duration_seconds ?? null,
  error: raw?.error ?? null
})
