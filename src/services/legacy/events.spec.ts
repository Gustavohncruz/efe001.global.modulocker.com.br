import { buildLegacyEventsSearchBody } from './events'

jest.mock('@/hooks/useHttpRequest', () => ({ useGet: jest.fn() }))

describe('buildLegacyEventsSearchBody', () => {
  it('ordena por at decrescente quando a tela não escolhe ordenação', () => {
    expect(buildLegacyEventsSearchBody({ limit: 10, offset: 0 })).toEqual({
      order: { attribute: 'at', direction: 'desc' },
      limit: 10,
      offset: 0
    })
  })

  it('respeita a ordenação escolhida no drawer', () => {
    expect(
      buildLegacyEventsSearchBody({ 'order[asc]': 'serialNumber' }).order
    ).toEqual({ attribute: 'serialNumber', direction: 'asc' })
  })

  it('leva o texto em query e os filtros em cláusulas', () => {
    expect(
      buildLegacyEventsSearchBody({
        search: 'battery',
        'notifCode[in]': 'BatteryLow,BatteryOk',
        'at[between]': '2026-10-01,2026-10-19'
      })
    ).toMatchObject({
      query: 'battery',
      filters: [
        {
          attribute: 'notifCode',
          operator: 'in',
          value: ['BatteryLow', 'BatteryOk']
        },
        {
          attribute: 'at',
          operator: 'between',
          value: ['2026-10-01', '2026-10-19']
        }
      ]
    })
  })
})
