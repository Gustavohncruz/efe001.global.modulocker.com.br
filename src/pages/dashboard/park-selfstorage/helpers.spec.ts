import {
  filtrarModulockers,
  intervaloDaJanela,
  isFiltro,
  isJanela,
  ticketMedio
} from './helpers'
import type { IModulockerResponse } from '@/pages/self-storage/types'

const modulocker = (patch: Partial<IModulockerResponse>) =>
  ({
    id: 'id',
    serialNumber: 'SN',
    online: false,
    ...patch
  }) as IModulockerResponse

describe('intervaloDaJanela', () => {
  const marco = Date.parse('2026-10-29T15:42:37.512Z')

  it('fecha a janela no minuto do marco, em UTC', () => {
    expect(intervaloDaJanela('24h', marco)).toEqual({
      startDate: '2026-10-28T15:42:00.000Z',
      endDate: '2026-10-29T15:42:00.000Z'
    })
  })

  it('volta o número de dias da janela', () => {
    expect(intervaloDaJanela('7d', marco).startDate).toBe(
      '2026-10-22T15:42:00.000Z'
    )
    expect(intervaloDaJanela('15d', marco).startDate).toBe(
      '2026-10-14T15:42:00.000Z'
    )
    expect(intervaloDaJanela('30d', marco).startDate).toBe(
      '2026-09-29T15:42:00.000Z'
    )
  })
})

describe('isJanela / isFiltro', () => {
  it('aceita só os valores conhecidos', () => {
    expect(isJanela('7d')).toBe(true)
    expect(isJanela('90d')).toBe(false)
    expect(isJanela(null)).toBe(false)
    expect(isFiltro('offline')).toBe(true)
    expect(isFiltro('qualquer')).toBe(false)
    expect(isFiltro(undefined)).toBe(false)
  })
})

describe('filtrarModulockers', () => {
  const lista = [
    modulocker({ id: 'a', online: true }),
    modulocker({ id: 'b', online: false }),
    modulocker({ id: 'c', online: true })
  ]

  it('separa online e offline', () => {
    expect(
      filtrarModulockers(lista, 'online', new Set()).map((m) => m.id)
    ).toEqual(['a', 'c'])
    expect(
      filtrarModulockers(lista, 'offline', new Set()).map((m) => m.id)
    ).toEqual(['b'])
  })

  it('nos filtros de pagamento, mantém só os ids com checkout', () => {
    const ids = new Set(['b', 'c'])
    expect(filtrarModulockers(lista, 'estornos', ids).map((m) => m.id)).toEqual(
      ['b', 'c']
    )
    expect(filtrarModulockers(lista, 'falhas-pagamento', new Set())).toEqual([])
  })

  it('todos devolve a lista inteira', () => {
    expect(filtrarModulockers(lista, 'todos', new Set())).toHaveLength(3)
  })
})

describe('ticketMedio', () => {
  it('divide o total pelas transações, em centavos inteiros', () => {
    expect(ticketMedio(1000, 3)).toBe(333)
  })

  it('sem transação não há ticket', () => {
    expect(ticketMedio(0, 0)).toBeUndefined()
    expect(ticketMedio(undefined, 2)).toBeUndefined()
  })
})
