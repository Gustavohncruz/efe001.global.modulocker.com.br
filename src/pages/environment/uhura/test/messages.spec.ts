import { parkedView, pendingView } from '../helpers'
import { NOW } from './fixtures'

describe('parkedView', () => {
  it('lê evento, partition key e motivo do envelope ou dos headers', () => {
    const view = parkedView(
      {
        id: 'm1',
        routingKey: 'notification.inapp',
        exchange: 'uhura.notification',
        envelope: { event: 'created', partitionKey: 'u1', payload: { a: 1 } },
        raw: null,
        xDeath: [],
        reason: 'rejected',
        firstDeathQueue: null,
        firstDeathAt: null,
        deaths: 3,
        headers: { 'x-exception-message': 'boom' }
      },
      0
    )
    expect(view).toMatchObject({
      key: 'm1',
      selectId: 'm1',
      badge: '3× rejected',
      event: 'created',
      partitionKey: 'u1',
      when: '-',
      reason: 'boom',
      compact: '{"a":1}'
    })
  })

  it('mensagem sem id não é selecionável', () => {
    const view = parkedView(
      {
        id: null,
        routingKey: 'rk',
        exchange: 'x',
        envelope: null,
        raw: 'texto',
        xDeath: [],
        reason: null,
        firstDeathQueue: null,
        firstDeathAt: null,
        deaths: 1,
        headers: {}
      },
      4
    )
    expect(view).toMatchObject({
      key: 'sem-id-4',
      selectId: '',
      event: 'rk',
      badge: '1× morta',
      compact: 'texto'
    })
  })
})

describe('pendingView', () => {
  it('usa o id numérico da linha e a idade', () => {
    const view = pendingView(
      {
        id: 42,
        domain: 'notification.inapp',
        event: 'created',
        partitionkey: null,
        createdAt: new Date(NOW - 90_000).toISOString(),
        envelope: { id: 'env-1', payload: 'x' }
      },
      NOW
    )
    expect(view).toMatchObject({
      selectId: '42',
      title: 'env-1',
      badge: '#42',
      partitionKey: '-',
      when: '1 min'
    })
  })
})
