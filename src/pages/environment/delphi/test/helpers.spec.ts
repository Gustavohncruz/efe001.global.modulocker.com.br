import type {
  DelphiOverview,
  DelphiServiceState,
  DelphiThreadStack
} from '@/pages/environment/types'
import {
  daySeries,
  diskTone,
  formatUptime,
  heatmapSeries,
  historyCell,
  historyFileName,
  historyPeriod,
  historyRowKey,
  historyRows,
  httpSummary,
  kpis,
  progressLines,
  resolveService,
  serviceLabel,
  serviceRows,
  sortAlarms,
  stackGroupTitle,
  stackOrigin,
  stuckNote
} from '../helpers'

const NOW = Date.parse('2026-11-19T13:00:00Z')

function service(
  overrides: Partial<DelphiServiceState> = {}
): DelphiServiceState {
  return {
    name: 'Modulocker_ServerModulockerWebServiceRestHTTP',
    exe: 'ServerModulockerWebServiceRestHTTP.exe',
    status: 'Running',
    startMode: 'Auto',
    pid: 1508,
    startedAt: '2026-11-19T10:00:00Z',
    collectedAt: '2026-11-19T13:00:00Z',
    cpuPct: 1.2,
    privateMb: 440,
    workingSetMb: 48.9,
    threads: 20,
    threadsFixed: 15,
    threadsActive: 5,
    threadsStuck: 0,
    handles: 756,
    http: [{ port: 8090, code: 404, ms: 41 }],
    limit: { memoryMb: 550, threads: 80 },
    terminations24h: {
      total: 3,
      monitor: 3,
      failure: 0,
      manual: 0,
      unknown: 0
    },
    restartInProgress: false,
    ...overrides
  }
}

function overview(overrides: Partial<DelphiOverview> = {}): DelphiOverview {
  return {
    host: {
      id: 'h1',
      label: 'prod-condo-rescue',
      instanceId: 'i-0955bb10690deecdb',
      region: 'us-east-1',
      collectingSince: '2026-11-19T12:00:00Z',
      lastCollectedAt: '2026-11-19T13:00:00Z',
      lastCollectError: null,
      snapshot: {
        collectedAt: '2026-11-19T13:00:00Z',
        cores: 2,
        cpuPct: 2.6,
        memPct: 50.8,
        diskFreeGb: 3.89,
        bootAt: null,
        appLog: { count: 1, maxMb: 20, fileMb: 0.1, newest: 1 },
        monitorLimits: []
      }
    },
    alarms: [],
    services: [
      service(),
      service({
        name: 'ModulockerServerWebServiceRestAuth',
        status: 'Stopped',
        pid: 0,
        http: [],
        limit: null,
        privateMb: null,
        threads: null,
        threadsFixed: null,
        threadsActive: null,
        threadsStuck: null,
        handles: null,
        terminations24h: {
          total: 0,
          monitor: 0,
          failure: 0,
          manual: 0,
          unknown: 0
        }
      })
    ],
    terminations: {
      last24h: [
        {
          serviceName: 'Modulocker_ServerModulockerWebServiceRestHTTP',
          occurredAt: '2026-11-19T08:10:25Z',
          eventId: 7031,
          origin: 'monitor',
          detail: 'ResetProcess por meio da SnapShotProcess'
        },
        {
          serviceName: 'Modulocker_ServerModulockerWebServiceRest',
          occurredAt: '2026-11-19T09:00:00Z',
          eventId: 7031,
          origin: 'unknown',
          detail: null
        }
      ],
      total7d: 2,
      byHour7d: [
        {
          serviceName: 'Modulocker_ServerModulockerWebServiceRest',
          hours: [11, 14, ...new Array(22).fill(0)]
        }
      ],
      byDay7d: [
        {
          day: '2026-11-19',
          serviceName: 'Modulocker_ServerModulockerWebServiceRest',
          count: 16
        }
      ]
    },
    restarts: [
      {
        id: 'r1',
        serviceName: 'Modulocker_ServerModulockerWebServiceRestHTTP',
        reason: 'porta sem resposta',
        requestedByName: 'Fulano',
        status: 'succeeded',
        error: null,
        createdAt: '2026-11-19T12:30:00Z',
        finishedAt: '2026-11-19T12:30:20Z'
      }
    ],
    dependencyErrors24h: [
      { category: 'armario', count: 26 },
      { category: 'banco', count: 1 }
    ],
    ...overrides
  }
}

describe('Ambiente › Delphi helpers', () => {
  it('dá nome de gente aos serviços e mantém o nome técnico do que não conhece', () => {
    expect(serviceLabel('Modulocker_ServerModulockerWebServiceRestHTTP')).toBe(
      'REST HTTP · armários'
    )
    expect(serviceLabel('Outro_Servico')).toBe('Outro_Servico')
  })

  it('HTTP que responde 404 está vivo; código 0 é sem resposta', () => {
    expect(httpSummary([{ port: 8090, code: 404, ms: 41 }])).toEqual({
      text: 'Responde em 41 ms',
      ok: true
    })
    expect(httpSummary([{ port: 8090, code: 0, ms: 5000 }])).toEqual({
      text: 'Sem resposta na 8090',
      ok: false
    })
    expect(httpSummary([]).ok).toBeNull()
  })

  it('linha de serviço com a barra em relação ao limite do monitor', () => {
    const [http, auth] = serviceRows(overview().services, NOW)
    expect(http).toMatchObject({
      statusLabel: 'Rodando',
      tone: 'ok',
      uptime: '3 h 0 min',
      memory: { text: '440 de 550 MB', pct: 80 },
      threads: { pct: 25 }
    })
    expect(auth).toMatchObject({
      statusLabel: 'Parado',
      tone: 'critico',
      uptime: '-',
      restartable: false
    })
    expect(
      serviceRows(
        [service({ http: [{ port: 8090, code: 0, ms: 5000 }] })],
        NOW
      )[0].tone
    ).toBe('critico')
  })

  it('indicadores da visão geral', () => {
    const [running, terminations, errors, disk] = kpis(overview())
    expect(running).toMatchObject({ value: '1 de 2', tone: 'atencao' })
    expect(terminations.note).toBe('1 do monitor · 0 falhas · 1 sem origem')
    expect(terminations).toMatchObject({ value: 2, tone: 'atencao' })
    expect(errors).toMatchObject({
      value: 27,
      note: 'Comando ao armário 26 · Banco de dados 1'
    })
    expect(disk).toMatchObject({ value: 3.89, tone: 'atencao' })
  })

  it('tom do disco pela faixa de espaço livre', () => {
    expect(diskTone(null)).toBe('neutro')
    expect(diskTone(1.5)).toBe('critico')
    expect(diskTone(3)).toBe('atencao')
    expect(diskTone(20)).toBe('ok')
  })

  it('serviço selecionado cai para o padrão e depois para o primeiro do host', () => {
    const names = ['Outro', 'Modulocker_ServerModulockerWebServiceRestHTTP']
    expect(resolveService(names, 'Outro')).toBe('Outro')
    expect(resolveService(names, 'Sumiu')).toBe(
      'Modulocker_ServerModulockerWebServiceRestHTTP'
    )
    expect(resolveService(['Outro'])).toBe('Outro')
    expect(resolveService([])).toBeUndefined()
  })

  it('heatmap com 24 colunas por serviço', () => {
    const [row] = heatmapSeries(overview().terminations.byHour7d)
    expect(row.name).toBe('REST App')
    expect(row.data).toHaveLength(24)
    expect(row.data[1]).toEqual({ x: '01', y: 14 })
  })

  it('barras dos últimos 7 dias, com zero onde não houve terminação', () => {
    const { categories, series } = daySeries(
      overview().terminations.byDay7d,
      NOW
    )
    expect(categories).toHaveLength(7)
    expect(categories[6]).toBe('19/11')
    expect(series[0].data).toEqual([0, 0, 0, 0, 0, 0, 16])
  })

  it('histórico junta terminações e pedidos, do mais recente para o mais antigo', () => {
    const rows = historyRows(overview(), NOW)
    expect(rows.map((r) => r.originLabel)).toEqual([
      'Pedido · Fulano',
      'Não registrada',
      'Monitor'
    ])
    expect(rows[0].detail).toBe('porta sem resposta (concluído)')
  })

  it('alarmes críticos primeiro', () => {
    const base = {
      id: '',
      rule: '',
      serviceName: null,
      title: '',
      evidence: '',
      needsRestart: false,
      lastSeenAt: '',
      notifiedAt: null,
      notifyError: null
    }
    const sorted = sortAlarms([
      { ...base, id: 'i', severity: 'info', openedAt: '1' },
      { ...base, id: 'c', severity: 'critical', openedAt: '2' },
      { ...base, id: 'w', severity: 'warning', openedAt: '0' }
    ])
    expect(sorted.map((a) => a.id)).toEqual(['c', 'w', 'i'])
  })

  it('tempo no ar', () => {
    expect(formatUptime(null, NOW)).toBe('-')
    expect(formatUptime('2026-11-19T12:15:00Z', NOW)).toBe('45 min')
    expect(formatUptime('2026-11-07T17:35:00Z', NOW)).toBe('11 d 19 h')
  })
})

describe('histórico', () => {
  it('período em dias inteiros no fuso de Brasília, com o fim exclusivo no dia seguinte', () => {
    const p = historyPeriod('2026-11-01', '2026-11-03')
    expect(p.from).toBe('2026-11-01T03:00:00.000Z')
    expect(p.to).toBe('2026-11-04T03:00:00.000Z')
    expect(p.days).toBe(3)
  })

  it('sem fim vale um dia', () => {
    expect(historyPeriod('2026-11-22', '').days).toBe(1)
    expect(historyPeriod('2026-11-22', null).days).toBe(1)
  })

  it('formata células por coluna', () => {
    expect(historyCell('needsRestart', true)).toBe('sim')
    expect(historyCell('error', null)).toBe('-')
    expect(
      historyCell('serviceName', 'ModulockerServerWebServiceRestAuth')
    ).toBe('Auth')
    expect(historyCell('category', 'redis')).toBe('Redis')
    expect(historyCell('threads', 16)).toBe('16')
    expect(historyCell('occurredAt', '2026-11-22T15:30:00Z')).toContain('22/11')
  })

  it('chave da linha pelo id, ou por serviço + instante', () => {
    expect(historyRowKey({ id: 7 })).toBe('7')
    expect(
      historyRowKey({
        serviceName: 'Auth',
        collectedAt: '2026-11-22T15:30:00Z'
      })
    ).toBe('Auth|2026-11-22T15:30:00Z')
    expect(historyRowKey({ threads: 3 })).toBe('')
  })

  it('nome do arquivo de reserva', () => {
    expect(
      historyFileName(
        'prod-condo-rescue',
        'leituras',
        '2026-11-01T03:00:00.000Z',
        '2026-11-23T03:00:00.000Z'
      )
    ).toBe('delphi-prod-condo-rescue-leituras-2026-11-01_2026-11-23.csv')
  })
})

describe('threads paradas', () => {
  it('stuckNote só aparece com paradas', () => {
    expect(stuckNote(null)).toBeNull()
    expect(stuckNote(0)).toBeNull()
    expect(stuckNote(1)).toBe('1 parada')
    expect(stuckNote(2)).toBe('2 paradas')
  })

  it('a linha do serviço mantém "N de LIMITE" e leva a nota das paradas', () => {
    const [row] = serviceRows([service({ threads: 16, threadsStuck: 2 })], NOW)
    expect(row.threads.text).toBe('16 de 80')
    expect(row.threads.note).toBe('2 paradas')
    expect(row.threads.noteError).toBe(false)
  })

  it('20 paradas ou mais é crítico; sem paradas não há nota', () => {
    const [critical] = serviceRows([service({ threadsStuck: 20 })], NOW)
    expect(critical.threads.noteError).toBe(true)
    const [none] = serviceRows([service({ threadsStuck: null })], NOW)
    expect(none.threads.note).toBeUndefined()
  })
})

describe('pilhas capturadas', () => {
  const stack = (extra: Partial<DelphiThreadStack>) =>
    ({
      trigger: 'auto',
      requestedByName: null,
      requestedByEmail: null,
      ...extra
    }) as DelphiThreadStack

  it('stackOrigin diferencia automática de manual', () => {
    expect(stackOrigin(stack({}))).toBe('Automática')
    expect(
      stackOrigin(stack({ trigger: 'manual', requestedByName: 'Ana' }))
    ).toBe('Manual · Ana')
    expect(
      stackOrigin(stack({ trigger: 'manual', requestedByEmail: 'a@b.com' }))
    ).toBe('Manual · a@b.com')
  })

  it('stackGroupTitle', () => {
    expect(stackGroupTitle(1, null)).toBe('1 thread')
    expect(stackGroupTitle(3, '2026-11-19T13:00:00Z')).toMatch(
      /^3 threads, mais antiga desde 19\/11/
    )
  })
})

describe('progressLines', () => {
  it('separa hora e texto e marca o erro', () => {
    expect(
      progressLines(
        '10:00:01 === stage|install 1.0.1 ===\n\n10:00:09 ERRO: disco cheio\n'
      )
    ).toEqual([
      { time: '10:00:01', text: '=== stage|install 1.0.1 ===', error: false },
      { time: '10:00:09', text: 'ERRO: disco cheio', error: true }
    ])
  })

  it('linha sem hora é mantida e log vazio não gera linhas', () => {
    expect(progressLines('texto solto')).toEqual([
      { time: null, text: 'texto solto', error: false }
    ])
    expect(progressLines(null)).toEqual([])
  })
})
