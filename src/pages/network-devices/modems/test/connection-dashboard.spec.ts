import {
  brokerIntervals,
  disconnectReasonLabel,
  keepaliveIntervals,
  sessionRows,
  toStateChanges
} from '../dashboard/helpers'

const from = '2026-10-29T00:00:00.000Z'
const to = '2026-10-29T12:00:00.000Z'

const session = (
  connectedAt: string,
  disconnectedAt: string | null,
  extra: Partial<{ disconnectReason: string | null; disconnectEstimated: boolean }> = {}
) => ({
  connectedAt,
  disconnectedAt,
  disconnectReason: null,
  disconnectEstimated: false,
  ipAddress: null,
  keepaliveS: null,
  ...extra
})

describe('toStateChanges', () => {
  it('deixa a faixa vazia antes do primeiro registro e une as sessões sobrepostas', () => {
    const changes = toStateChanges(
      brokerIntervals(
        [
          session('2026-10-29T02:00:00.000Z', '2026-10-29T04:00:00.000Z'),
          // reconexão: a nova abre antes de a antiga terminar
          session('2026-10-29T03:59:00.000Z', '2026-10-29T06:00:00.000Z'),
          session('2026-10-29T08:00:00.000Z', null)
        ],
        to
      ),
      '2026-10-29T02:00:00.000Z',
      from,
      to
    )

    expect(changes).toEqual([
      { occurredAt: '2026-10-29T02:00:00.000Z', on: true, previous: null },
      { occurredAt: '2026-10-29T06:00:00.000Z', on: false, previous: true },
      { occurredAt: '2026-10-29T08:00:00.000Z', on: true, previous: false }
    ])
  })

  it('começa desligado quando há registro antes do primeiro período', () => {
    const changes = toStateChanges(
      keepaliveIntervals(
        [
          {
            startedAt: '2026-10-29T05:00:00.000Z',
            endedAt: '2026-10-29T07:00:00.000Z',
            lastAt: '2026-10-29T07:00:00.000Z',
            count: 120
          }
        ],
        to
      ),
      '2026-10-28T00:00:00.000Z',
      from,
      to
    )

    expect(changes).toEqual([
      { occurredAt: from, on: false, previous: null },
      { occurredAt: '2026-10-29T05:00:00.000Z', on: true, previous: false },
      { occurredAt: '2026-10-29T07:00:00.000Z', on: false, previous: true }
    ])
  })

  it('não desenha nada sem registro', () => {
    expect(toStateChanges([], null, from, to)).toEqual([])
  })
})

describe('disconnectReasonLabel', () => {
  it('traduz o motivo do broker e diz quando o fim foi estimado', () => {
    expect(
      disconnectReasonLabel({ disconnectReason: 'keepalive_timeout', disconnectEstimated: false })
    ).toBe('Parou de responder ao broker')
    expect(
      disconnectReasonLabel({ disconnectReason: null, disconnectEstimated: true })
    ).toBe('Sem aviso do broker')
    expect(
      disconnectReasonLabel({ disconnectReason: 'algo_novo', disconnectEstimated: false })
    ).toBe('algo_novo')
  })
})

describe('sessionRows', () => {
  it('ordena da mais recente e mede a sessão aberta até o fim do período', () => {
    const rows = sessionRows(
      [
        session('2026-10-29T02:00:00.000Z', '2026-10-29T03:00:00.000Z'),
        session('2026-10-29T11:00:00.000Z', null)
      ],
      to
    )

    expect(rows.map((row) => [row.connectedAt, row.durationSeconds])).toEqual([
      ['2026-10-29T11:00:00.000Z', 3600],
      ['2026-10-29T02:00:00.000Z', 3600]
    ])
  })
})
