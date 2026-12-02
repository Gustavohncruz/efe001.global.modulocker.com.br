import { defaultGranularity, fillSeriesDays, groupSeries } from './helpers'

describe('fillSeriesDays', () => {
  it('preenche com zero os dias sem reserva', () => {
    expect(
      fillSeriesDays([
        { day: '2026-02-27', rents: 2 },
        { day: '2026-03-02', rents: 5 }
      ])
    ).toEqual([
      { day: '2026-02-27', rents: 2 },
      { day: '2026-02-28', rents: 0 },
      { day: '2026-03-01', rents: 0 },
      { day: '2026-03-02', rents: 5 }
    ])
  })

  it('devolve vazio sem pontos', () => {
    expect(fillSeriesDays([])).toEqual([])
  })
})

describe('groupSeries', () => {
  const days = fillSeriesDays([
    { day: '2026-09-27', rents: 1 },
    { day: '2026-09-28', rents: 2 },
    { day: '2026-10-04', rents: 3 },
    { day: '2026-10-05', rents: 4 }
  ])

  it('agrupa por semana começando na segunda', () => {
    expect(groupSeries(days, 'week')).toEqual([
      { start: '2026-09-21', rents: 1 },
      { start: '2026-09-28', rents: 5 },
      { start: '2026-10-05', rents: 4 }
    ])
  })

  it('agrupa por mês', () => {
    expect(groupSeries(days, 'month')).toEqual([
      { start: '2026-09-01', rents: 3 },
      { start: '2026-10-01', rents: 7 }
    ])
  })
})

describe('defaultGranularity', () => {
  it('escolhe pela extensão da série', () => {
    expect(defaultGranularity(30)).toBe('day')
    expect(defaultGranularity(200)).toBe('week')
    expect(defaultGranularity(700)).toBe('month')
  })
})
