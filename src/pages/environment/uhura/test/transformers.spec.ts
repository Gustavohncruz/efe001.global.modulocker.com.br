import {
  cellOf,
  count,
  kpis,
  matrixView,
  problemChips,
  stationView,
  stuckRows,
  unavailableSections
} from '../helpers'
import { NOW, matrixRow, snapshot, station } from './fixtures'

describe('fonte fora não vira zero', () => {
  it('count de null é "-"', () => {
    expect(count(null)).toBe('-')
    expect(count(undefined)).toBe('-')
    expect(count(0)).toBe('0')
  })

  it('sem métricas, os indicadores que dependem delas saem como sem fonte', () => {
    const list = kpis(snapshot(), NOW)
    const byName = Object.fromEntries(list.map((kpi) => [kpi.name, kpi]))

    expect(byName['Parado no outbox']).toMatchObject({
      value: 0,
      missing: false
    })
    expect(byName['Em parking']).toMatchObject({ value: 0, missing: false })
    expect(byName['Filas legadas']).toMatchObject({ value: 0, missing: false })
    for (const name of [
      'Filas sem consumidor',
      'Descartadas sem grupo (24h)',
      'Falhas de handler (24h)',
      'RPC p95',
      'Timeouts RPC (24h)',
      'Publicações/s',
      'Entregas/s',
      'Reconexões AMQP (24h)'
    ]) {
      expect(byName[name]).toMatchObject({ value: '-', missing: true })
    }
  })

  it('nenhuma station respondendo: o outbox não é "0 pendentes"', () => {
    const list = kpis(
      snapshot({
        stations: [station({ health: 'unreachable', outboxPending: null })]
      }),
      NOW
    )
    expect(list[0]).toMatchObject({
      name: 'Parado no outbox',
      missing: true,
      tag: 'SEM RESPOSTA'
    })
  })

  it('lista as seções sem fonte', () => {
    expect(unavailableSections(snapshot())).toEqual([
      'RPC',
      'fluxo do broker',
      'latência e contadores do SDK',
      'erros recentes'
    ])
  })
})

describe('problemas', () => {
  it('o chip leva ao painel que resolve', () => {
    const chips = problemChips(
      snapshot({
        problems: [
          {
            id: 'parking:a:b',
            severity: 'critical',
            title: '2 mensagens em quarentena',
            detail: '',
            link: {
              page: 'uhura.parking',
              params: { station: 'ews003', domain: 'a', group: 'b' }
            }
          },
          {
            id: 'relay-pausado:ews003',
            severity: 'warning',
            title: 'Relay pausado',
            detail: '',
            link: { page: 'uhura.station', params: { station: 'ews003' } }
          }
        ]
      })
    )
    expect(chips).toEqual([
      {
        id: 'parking:a:b',
        text: '2 mensagens em quarentena',
        tone: 'danger',
        href: '/ambiente/uhura?ver=parking&station=ews003&domain=a&group=b'
      },
      {
        id: 'relay-pausado:ews003',
        text: 'Relay pausado',
        tone: 'warn',
        href: '/ambiente/uhura?ver=station&station=ews003'
      }
    ])
  })
})

describe('coisas paradas', () => {
  it('outbox atrasado vem com "Republicar todos", vermelho antes do âmbar', () => {
    const rows = stuckRows(
      snapshot({
        stations: [
          station({
            name: 'ews003',
            outboxPending: 4,
            oldestPendingAt: new Date(NOW - 5 * 60_000).toISOString()
          })
        ],
        matrix: [
          matrixRow({
            domain: 'a',
            group: 'g',
            queue: 'uhura.a.g.q',
            paused: true,
            ready: 3
          })
        ]
      }),
      NOW
    )
    expect(rows.map((row) => [row.key, row.tone])).toEqual([
      ['outbox:ews003', 'danger'],
      ['pausa:uhura.a.g.q', 'warn']
    ])
    expect(rows[0].state).toBe('4 pendentes · mais antigo há 5 min')
    expect(rows[0].actions.map((action) => action.label)).toEqual([
      'Ver outbox',
      'Republicar todos'
    ])
  })

  it('parking tem reprocessar e descartar todas', () => {
    const [row] = stuckRows(
      snapshot({
        matrix: [
          matrixRow({
            domain: 'a',
            group: 'g',
            queue: 'uhura.a.g.q',
            parking: 2
          })
        ]
      }),
      NOW
    )
    expect(row.name).toBe('uhura.a.g.parking.q')
    expect(row.actions.map((action) => action.href)).toEqual([
      '/ambiente/uhura?ver=parking&station=ews003&domain=a&group=g',
      '/ambiente/uhura?tipo=parking-reprocessar&station=ews003&domain=a&group=g&all=true',
      '/ambiente/uhura?tipo=parking-descartar&station=ews003&domain=a&group=g&all=true'
    ])
  })
})

describe('station', () => {
  it('relay pausado vence acumulando', () => {
    const view = stationView(
      station({ relayPaused: true, health: 'backlog' }),
      NOW
    )
    expect([view.tone, view.state]).toEqual(['warn', 'Relay pausado'])
  })

  it('sem resposta: números viram "?"', () => {
    const view = stationView(
      station({ health: 'unreachable', outboxPending: null }),
      NOW
    )
    expect(view.state).toBe('Sem resposta')
    expect(
      view.fields.find((field) => field.label === 'Pendentes')?.value
    ).toBe('?')
  })
})

describe('matriz', () => {
  it('célula sem fila é "sem ligação" e não abre nada', () => {
    expect(cellOf(undefined, 'a', 'g')).toMatchObject({
      tone: 'empty',
      value: '-',
      href: null
    })
  })

  it('pronta sem consumidor é ruim; sem métrica sai "-"', () => {
    expect(cellOf(matrixRow({ ready: 3, consumers: 0 }), 'a', 'g').tone).toBe(
      'bad'
    )
    expect(
      cellOf(
        matrixRow({ ready: null, unacked: null, consumers: null }),
        'a',
        'g'
      )
    ).toMatchObject({
      value: '-',
      sub: '- s/ack · - cons.'
    })
  })

  it('uma linha por domínio, uma coluna por grupo', () => {
    const view = matrixView(
      snapshot({
        matrix: [
          matrixRow({ domain: 'b', group: 'g1' }),
          matrixRow({ domain: 'a', group: 'g2', bound: false })
        ]
      })
    )
    expect(view.groups).toEqual(['g1', 'g2'])
    expect(view.lines.map((line) => [line.domain, line.note])).toEqual([
      ['a', 'sem grupo ligado'],
      ['b', null]
    ])
    expect(view.lines[0].cells[0].tone).toBe('empty')
  })
})
