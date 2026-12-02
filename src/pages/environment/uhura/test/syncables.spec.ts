import type {
  UhuraSyncableHandler,
  UhuraSyncablesOverview
} from '@/pages/environment/types'
import {
  filterHandlers,
  handlerView,
  interval,
  syncablesView,
  viewHref,
  viewOf
} from '../helpers'

const NOW = new Date('2026-11-13T14:32:00Z').getTime()

const handler = (
  over: Partial<UhuraSyncableHandler> = {}
): UhuraSyncableHandler => ({
  database: 'ews034',
  service: 'SyncResidentsModulockerService',
  enabled: true,
  discoveredAt: '2026-11-01T00:00:00Z',
  lastSeenAt: '2026-11-13T09:00:00Z',
  group: 'ews034',
  version: 3,
  params: { maxConcurrency: 4 },
  hasOnExhausted: false,
  announcedAt: '2026-11-13T09:12:00Z',
  counts: {
    NotSynched: 18,
    RunningSynch: 4,
    ScheduledToRetry: 9,
    Exhausted: 31,
    Synched: 982,
    Discarded: 2
  },
  total: 1046,
  ...over
})

const overview = (
  handlers: UhuraSyncableHandler[],
  unavailable: string[] = []
): UhuraSyncablesOverview => ({ version: '0.1.0', handlers, unavailable })

describe('visão na URL', () => {
  it('sem parâmetro é o barramento; `visao=syncables` troca', () => {
    expect(viewOf(new URLSearchParams(''))).toBe('barramento')
    expect(viewOf(new URLSearchParams('visao=syncables'))).toBe('syncables')
    expect(viewOf(new URLSearchParams('visao=outra'))).toBe('barramento')
    expect(viewHref('syncables')).toBe('/ambiente/uhura?visao=syncables')
    expect(viewHref('barramento')).toBe('/ambiente/uhura')
  })
})

describe('linha do handler', () => {
  it('junta sincronizados e encerrados, e descreve a origem', () => {
    const view = handlerView(handler(), NOW)
    expect(view.key).toBe('ews034:SyncResidentsModulockerService')
    expect(view.origin).toBe('ews034 · serviço ews034 · v3')
    expect(view.buckets).toEqual({
      waiting: 18,
      running: 4,
      retry: 9,
      exhausted: 31,
      done: 984
    })
    expect(view.summary).toBe(
      '18 aguardando · 4 em execução · 9 em retry · 984 concluídos'
    )
    expect(view.dispatch).toBe('Gestor')
    expect(view.mode).toBe('Comum')
    expect(view.announced).toBe('há 5 h')
    expect(view.staleAnnounce).toBe(false)
  })

  it('indeterminado mostra o intervalo', () => {
    const view = handlerView(
      handler({ params: { indeterminate: { intervalMs: 1_800_000 } } }),
      NOW
    )
    expect(view.mode).toBe('Indeterminado · 30 min')
    expect(view.indeterminate).toBe(true)
    expect(interval(7_200_000)).toBe('2 h')
    expect(interval(45_000)).toBe('45 s')
  })

  it('database sem resposta não vira zero', () => {
    const view = handlerView(handler({ counts: null, total: null }), NOW)
    expect(view.buckets).toBeNull()
    expect(view.exhausted).toBeNull()
    expect(view.summary).toBe('database sem resposta')
  })

  it('só supervisionado nunca anunciado não é alerta; habilitado sem anúncio é', () => {
    const supervised = handlerView(
      handler({
        enabled: false,
        announcedAt: null,
        version: null,
        group: null
      }),
      NOW
    )
    expect(supervised.dispatch).toBe('Serviço')
    expect(supervised.announced).toBe('nunca')
    expect(supervised.origin).toBe('ews034')
    expect(supervised.staleAnnounce).toBe(false)

    expect(
      handlerView(handler({ announcedAt: '2026-11-11T09:00:00Z' }), NOW)
        .staleAnnounce
    ).toBe(true)
    expect(handlerView(handler({ announcedAt: null }), NOW).staleAnnounce).toBe(
      true
    )
  })
})

describe('visão de syncables', () => {
  const data = overview(
    [
      handler(),
      handler({
        service: 'tts-convert',
        database: 'ews033',
        group: 'ews033',
        announcedAt: '2026-11-11T09:00:00Z',
        counts: { NotSynched: 212, Synched: 5130 }
      }),
      handler({
        service: 'device-status-cache',
        database: 'ews038',
        params: { indeterminate: { intervalMs: 1_800_000 } },
        counts: { NotSynched: 1988, RunningSynch: 12 }
      }),
      handler({
        service: 'inbox-delivery-sync',
        database: 'ews033',
        enabled: false,
        announcedAt: null,
        version: null,
        counts: { ScheduledToRetry: 14, Exhausted: 198, Synched: 22841 }
      })
    ],
    ['ews013']
  )

  it('soma os indicadores e conta quem o gestor despacha', () => {
    const view = syncablesView(data, NOW)
    const byName = Object.fromEntries(view.kpis.map((kpi) => [kpi.name, kpi]))
    expect(byName['Aguardando a vez'].value).toBe(2218)
    expect(byName['Em execução'].value).toBe(16)
    expect(byName['Esperando retry']).toMatchObject({ value: 23, tone: 'warn' })
    expect(byName['Esgotados']).toMatchObject({ value: 229, tone: 'danger' })
    expect(byName['Despachados pelo gestor'].value).toBe('3 de 4')
    expect(view.freshness).toBe('3 databases · 4 handlers')
  })

  it('lista os problemas: esgotados do maior para o menor, anúncio velho e database fora', () => {
    const view = syncablesView(data, NOW)
    expect(view.title).toBe('4 coisas pedem atenção')
    expect(view.chips.map((chip) => [chip.text, chip.tone])).toEqual([
      ['198 esgotados em inbox-delivery-sync', 'danger'],
      ['31 esgotados em SyncResidentsModulockerService', 'danger'],
      ['tts-convert habilitado, sem anúncio há 2 d', 'warn'],
      ['database ews013 não respondeu', 'warn']
    ])
    expect(
      syncablesView(overview([handler({ counts: { Synched: 1 } })]), NOW).title
    ).toBe('Nada pedindo atenção')
  })

  it('conta e aplica os filtros de handler, com busca', () => {
    const view = syncablesView(data, NOW)
    expect(
      Object.fromEntries(view.filters.map((f) => [f.id, f.total]))
    ).toEqual({
      todos: 4,
      gestor: 3,
      supervisionados: 1,
      esgotados: 2,
      indeterminados: 1
    })
    expect(
      filterHandlers(view.handlers, 'esgotados', '').map((h) => h.service)
    ).toEqual(['SyncResidentsModulockerService', 'inbox-delivery-sync'])
    expect(
      filterHandlers(view.handlers, 'todos', ' EWS033 ').map((h) => h.service)
    ).toEqual(['tts-convert', 'inbox-delivery-sync'])
    expect(filterHandlers(view.handlers, 'gestor', 'inbox')).toEqual([])
  })
})
