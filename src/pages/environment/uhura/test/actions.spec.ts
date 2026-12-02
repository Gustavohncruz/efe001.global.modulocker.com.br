import type { UhuraActionsApi } from '@/services/environment'
import { buildSpec, executeAction, type ActionRequest } from '../helpers'
import { NOW, matrixRow, snapshot, station } from './fixtures'

const request = (over: Partial<ActionRequest>): ActionRequest => ({
  kind: 'relay-pausar',
  station: 'ews003',
  domain: '',
  group: '',
  ids: [],
  all: false,
  id: null,
  ...over
})

const context = (over = {}) => ({
  snapshot: snapshot(),
  parking: null,
  outbox: null,
  mode: 'republish' as const,
  now: NOW,
  ...over
})

describe('buildSpec', () => {
  it('esvaziar pede o nome da fila e mostra a rota do ews038', () => {
    const spec = buildSpec(
      request({ kind: 'fila-esvaziar', domain: 'a', group: 'g' }),
      context({
        snapshot: snapshot({
          matrix: [
            matrixRow({
              domain: 'a',
              group: 'g',
              queue: 'uhura.a.g.q',
              ready: 9
            })
          ]
        })
      })
    )
    expect(spec.typed).toBe('uhura.a.g.q')
    expect(spec.danger).toBe(true)
    expect(spec.route).toBe('POST /uhura/ews003/queues/purge')
    expect(
      spec.facts.find((fact) => fact.label === 'Mensagens prontas')?.value
    ).toBe('9')
  })

  it('republicar com relay pausado avisa que nada sai', () => {
    const spec = buildSpec(
      request({ kind: 'outbox-republicar', all: true }),
      context({
        snapshot: snapshot({
          stations: [station({ relayPaused: true, outboxPending: 3 })]
        })
      })
    )
    expect(spec.title).toBe('Republicar 3 pendentes do outbox')
    expect(spec.notes[0]).toMatch(/PAUSADO/)
    expect(spec.backHref).toBe('/ambiente/uhura?ver=station&station=ews003')
  })

  it('aposentar no modo descartar é destrutivo', () => {
    const spec = buildSpec(
      request({ kind: 'legado-aposentar', domain: 'a' }),
      context({ mode: 'drop' })
    )
    expect(spec.danger).toBe(true)
    expect(spec.modes?.map((mode) => mode.id)).toEqual(['republish', 'drop'])
    expect(spec.audit).toBe(
      'Retirou a fila antiga do domínio a (drop) pela station ews003'
    )
  })
})

describe('executeAction', () => {
  const api = () =>
    ({
      replayParking: jest.fn().mockResolvedValue({
        station: 'ews003',
        result: {
          replayed: 2,
          dropped: 0,
          discarded: 0,
          kept: 1,
          unscanned: 0,
          notFound: ['z']
        }
      }),
      republishOutbox: jest.fn().mockResolvedValue({
        station: 'ews003',
        result: { reset: 2, kicked: true, relayPaused: true }
      }),
      setConsumers: jest.fn().mockResolvedValue({
        station: 'controle',
        requestedVia: 'ews003',
        result: {}
      })
    }) as unknown as UhuraActionsApi

  it('reprocessar manda os ids e diz o que não achou', async () => {
    const fake = api()
    const outcome = await executeAction(
      fake,
      request({
        kind: 'parking-reprocessar',
        domain: 'a',
        group: 'g',
        ids: ['x', 'z']
      }),
      'handler corrigido',
      'republish'
    )
    expect(fake.replayParking).toHaveBeenCalledWith(
      'ews003',
      'a',
      'g',
      { ids: ['x', 'z'] },
      'handler corrigido'
    )
    expect(outcome.title).toBe('2 mensagens reprocessadas')
    expect(outcome.facts).toEqual([
      { label: 'Parking agora', value: '1' },
      { label: 'Não encontradas', value: 'z', tone: 'warn' }
    ])
  })

  it('republicar ids do outbox manda números', async () => {
    const fake = api()
    const outcome = await executeAction(
      fake,
      request({ kind: 'outbox-republicar', ids: ['3', '4'] }),
      'broker voltou',
      'republish'
    )
    expect(fake.republishOutbox).toHaveBeenCalledWith(
      'ews003',
      { ids: [3, 4] },
      'broker voltou'
    )
    expect(outcome.title).toBe('2 linhas devolvidas ao relay')
    expect(outcome.facts[0].tone).toBe('warn')
  })

  it('pausa de consumo diz qual station de controle respondeu', async () => {
    const outcome = await executeAction(
      api(),
      request({ kind: 'fila-pausar', domain: 'a', group: 'g' }),
      'manutenção',
      'republish'
    )
    expect(outcome.facts).toContainEqual({
      label: 'Comando por',
      value: 'station controle'
    })
  })
})
