import type { IHookRoute, IHookStats } from '@/pages/environment/types'
import {
  hookKpis,
  hourlySeries,
  routeFormValues,
  routeRows,
  toRoutePayload
} from '../helpers'

const route = (overrides: Partial<IHookRoute> = {}): IHookRoute => ({
  id: 'r1',
  arg: 'asaas',
  sendToQueue: true,
  queue: null,
  exchange: 'ex',
  routingKey: 'rk',
  useHeader: false,
  headerName: null,
  hasHeaderValue: false,
  state: 'active',
  createdAt: '2026-11-01T00:00:00Z',
  updatedAt: '2026-11-01T00:00:00Z',
  ...overrides
})

const stats: IHookStats = {
  generatedAt: '2026-11-24T12:30:00',
  routes: [
    {
      id: 'r2',
      arg: 'meta',
      lastAt: '2026-11-24T12:00:00',
      last24h: 5,
      last7d: 9
    }
  ],
  hourly: [{ arg: 'meta', hour: '2026-11-24T12:00:00', count: 5 }]
}

const url = (arg: string) => `https://api/v1/callback/${arg}`

describe('routeRows', () => {
  it('ordena pelo nome, cruza com as estatísticas e monta a URL', () => {
    const rows = routeRows(
      [route({ id: 'r2', arg: 'meta' }), route({ id: 'r1', arg: 'asaas' })],
      stats,
      url
    )

    expect(rows.map((row) => row.arg)).toEqual(['asaas', 'meta'])
    expect(rows[0]).toMatchObject({ lastAt: null, last24h: 0, last7d: 0 })
    expect(rows[1]).toMatchObject({
      inboundUrl: 'https://api/v1/callback/meta',
      last24h: 5,
      last7d: 9
    })
  })

  it('zera tudo sem estatísticas', () => {
    expect(routeRows([route()], undefined, url)[0].last7d).toBe(0)
  })
})

describe('hookKpis', () => {
  it('soma as chamadas e conta as rotas silenciosas', () => {
    const rows = routeRows(
      [route({ id: 'r2', arg: 'meta' }), route({ id: 'r1', arg: 'asaas' })],
      stats,
      url
    )
    const byKey = Object.fromEntries(
      hookKpis(rows).map((kpi) => [kpi.key, kpi])
    )

    expect(byKey.routes.value).toBe(2)
    expect(byKey.calls24h.value).toBe(5)
    expect(byKey.calls7d.value).toBe(9)
    expect(byKey.silent).toMatchObject({
      value: 1,
      tone: 'atencao',
      note: 'rotas sem tráfego recente'
    })
  })

  it('não traz nota quando todas as rotas tiveram tráfego', () => {
    const silent = hookKpis([]).find((kpi) => kpi.key === 'silent')
    expect(silent).toMatchObject({ value: 0, note: undefined })
  })
})

describe('hourlySeries', () => {
  it('devolve 24 horas terminando na hora de generatedAt', () => {
    const { labels, series } = hourlySeries(stats)

    expect(labels).toHaveLength(24)
    expect(labels[23]).toBe('12:00')
    expect(series).toEqual([{ name: 'meta', data: [...Array(23).fill(0), 5] }])
  })

  it('fica vazio sem estatísticas', () => {
    expect(hourlySeries()).toEqual({ labels: [], series: [] })
  })
})

describe('toRoutePayload', () => {
  it('omite o token vazio na edição e os campos de fila sem repasse', () => {
    const values = {
      ...routeFormValues(route({ useHeader: true, headerName: 'x-token' })),
      sendToQueue: false
    }

    expect(toRoutePayload(values, true)).toEqual({
      arg: 'asaas',
      sendToQueue: false,
      useHeader: true,
      headerName: 'x-token'
    })
  })

  it('envia o token vazio na criação', () => {
    expect(toRoutePayload(routeFormValues(), false)).toMatchObject({
      headerValue: ''
    })
  })
})
