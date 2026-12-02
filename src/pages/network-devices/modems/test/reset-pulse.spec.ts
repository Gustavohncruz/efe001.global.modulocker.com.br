import { toModemResetPulse } from '@/services/network-devices/to-modem-reset-pulse'
import { resetPulseValidationSchema } from '../schema'

describe('toModemResetPulse', () => {
  it('renomeia os campos do último pulso para o módulo', () => {
    expect(
      toModemResetPulse({
        status: 'done',
        requested_at: '2026-10-20T12:00:00.000Z',
        started_at: '2026-10-20T12:00:01.000Z',
        ended_at: '2026-10-20T12:00:06.000Z',
        duration_seconds: 5,
        error: null
      })
    ).toEqual({
      status: 'done',
      requestedAt: '2026-10-20T12:00:00.000Z',
      startedAt: '2026-10-20T12:00:01.000Z',
      endedAt: '2026-10-20T12:00:06.000Z',
      durationSeconds: 5,
      error: null
    })
  })

  it('mantém o motivo da falha', () => {
    expect(
      toModemResetPulse({
        status: 'failed',
        requested_at: '2026-10-20T12:00:00.000Z',
        started_at: null,
        ended_at: null,
        duration_seconds: 5,
        error: 'SLIC sem resposta'
      })
    ).toMatchObject({ status: 'failed', error: 'SLIC sem resposta' })
  })

  it('devolve tudo nulo quando o modem nunca recebeu um pulso', () => {
    const empty = {
      status: null,
      requestedAt: null,
      startedAt: null,
      endedAt: null,
      durationSeconds: null,
      error: null
    }

    expect(toModemResetPulse({ status: null })).toEqual(empty)
    expect(toModemResetPulse(undefined)).toEqual(empty)
  })
})

describe('resetPulseValidationSchema', () => {
  const isValid = (durationSeconds: unknown) =>
    resetPulseValidationSchema.isValidSync({ durationSeconds })

  it('aceita inteiros de 1 a 60', () => {
    expect(isValid(1)).toBe(true)
    expect(isValid(5)).toBe(true)
    expect(isValid(60)).toBe(true)
  })

  it('recusa fora da faixa, fração e campo vazio', () => {
    expect(isValid(0)).toBe(false)
    expect(isValid(61)).toBe(false)
    expect(isValid(2.5)).toBe(false)
    expect(isValid('')).toBe(false)
  })
})
