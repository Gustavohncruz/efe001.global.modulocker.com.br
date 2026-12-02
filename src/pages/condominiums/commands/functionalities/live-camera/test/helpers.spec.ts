import {
  durationLabel,
  remainingLabel,
  watchAuthorization,
  WATCH_DURATIONS_S
} from '../helpers'

describe('live-camera helpers', () => {
  it('prazos oferecidos ficam dentro da faixa aceita pelo backend (30..600)', () => {
    WATCH_DURATIONS_S.forEach((seconds) => {
      expect(seconds).toBeGreaterThanOrEqual(30)
      expect(seconds).toBeLessThanOrEqual(600)
    })
  })

  it('durationLabel usa minutos a partir de 60 s', () => {
    expect(durationLabel(30)).toBe('30 s')
    expect(durationLabel(60)).toBe('1 min')
    expect(durationLabel(600)).toBe('10 min')
  })

  it('remainingLabel formata m:ss e nunca fica negativo', () => {
    expect(remainingLabel(125_000, 0)).toBe('2:05')
    expect(remainingLabel(1_500, 1_000)).toBe('0:01')
    expect(remainingLabel(1_000, 5_000)).toBe('0:00')
  })

  it('watchAuthorization monta Basic usuario:token', () => {
    expect(watchAuthorization('watch', 'abc')).toBe(`Basic ${btoa('watch:abc')}`)
  })
})
