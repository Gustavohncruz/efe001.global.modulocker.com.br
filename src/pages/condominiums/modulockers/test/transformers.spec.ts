import {
  countBoxSize,
  countBoxesBySize,
  countSetBoxes,
  formatBoxDistribution,
  formatConnection,
  matchesBoxesQuery,
  modulesToBuilderData,
  modulesToBuilderSets,
} from '../transformers'
import type { ICondoModulockerModule, ICondoSet } from '../../types'

const box = (size: string, slot: number, extra: Record<string, unknown> = {}) =>
  ({ size, slot, tag: slot, isThermal: false, ...extra }) as never

const modules = (
  ...lists: ReturnType<typeof box>[][]
): ICondoModulockerModule[] =>
  lists.map((boxes, index) => ({ id: `module-${index}`, boxes }) as never)

describe('countBoxesBySize', () => {
  it('deve contar os boxes de cada tamanho exibido', () => {
    const counts = countBoxesBySize(
      modules([box('P', 1), box('M', 2), box('M', 3)], [box('XG', 4)]),
    )
    expect(counts).toEqual({ P: 1, M: 2, G: 0, GG: 0, XG: 1 })
  })

  it('deve zerar todos os tamanhos sem módulos', () => {
    expect(countBoxesBySize()).toEqual({ P: 0, M: 0, G: 0, GG: 0, XG: 0 })
  })

  it('deve ignorar módulo sem boxes', () => {
    expect(countBoxesBySize(modules([]))).toEqual({
      P: 0,
      M: 0,
      G: 0,
      GG: 0,
      XG: 0,
    })
  })

  it('deve ignorar tamanhos fora da lista exibida', () => {
    const counts = countBoxesBySize(modules([box('C', 1), box('P', 2)]))
    expect(counts).toEqual({ P: 1, M: 0, G: 0, GG: 0, XG: 0 })
  })
})

const SEPARATOR = '\u00a0\u00a0\u00a0'

describe('formatBoxDistribution', () => {
  it('deve formatar a distribuição na ordem dos tamanhos', () => {
    expect(formatBoxDistribution(modules([box('P', 1), box('M', 2)]))).toBe(
      ['P: 1', 'M: 1', 'G: 0', 'GG: 0', 'XG: 0'].join(SEPARATOR),
    )
  })

  it('deve formatar a distribuição vazia', () => {
    expect(formatBoxDistribution()).toBe(
      ['P: 0', 'M: 0', 'G: 0', 'GG: 0', 'XG: 0'].join(SEPARATOR),
    )
  })
})

describe('formatConnection', () => {
  it('deve rotular o modulocker conectado', () => {
    expect(formatConnection(true)).toBe('Online')
  })

  it('deve rotular o modulocker fora do ar', () => {
    expect(formatConnection(false)).toBe('Offline')
    expect(formatConnection()).toBe('Offline')
  })
})

describe('countSetBoxes', () => {
  it('deve contar módulos, boxes e a distribuição do conjunto', () => {
    const set = {
      id: 'set-1',
      modules: modules([box('C', 0), box('P', 1), box('M', 2)], [box('G', 3)]),
    } as unknown as ICondoSet

    expect(countSetBoxes(set)).toEqual({
      modulesCount: 2,
      boxesCount: 3,
      bySize: { P: 1, M: 1, G: 1, GG: 0, XG: 0 },
    })
  })

  it('deve zerar as contagens do conjunto sem módulos', () => {
    expect(
      countSetBoxes({ id: 'set-1' } as unknown as ICondoSet),
    ).toMatchObject({ modulesCount: 0, boxesCount: 0 })
  })
})

describe('countBoxSize', () => {
  it('deve somar o tamanho pedido em todos os módulos', () => {
    expect(
      countBoxSize(modules([box('P', 1), box('M', 2)], [box('P', 3)]), 'P'),
    ).toBe(2)
  })

  it('deve devolver zero sem módulos', () => {
    expect(countBoxSize(undefined, 'P')).toBe(0)
  })
})

describe('modulesToBuilderData', () => {
  it('deve numerar os boxes na ordem dos slots', () => {
    const [first] = modulesToBuilderData(modules([box('P', 2), box('P', 1)]))
    expect(first).toEqual([
      { key: 1, value: 'P' },
      { key: 2, value: 'P' },
    ])
  })

  it('deve ocupar os slots extras de cada tamanho com "merged"', () => {
    const [first] = modulesToBuilderData(modules([box('G', 1)]))
    expect(first).toEqual([
      { key: 1, value: 'G' },
      { key: 0, value: 'merged' },
      { key: 0, value: 'merged' },
    ])
  })

  it('deve tratar o box térmico como MT', () => {
    const [first] = modulesToBuilderData(
      modules([box('M', 1, { isThermal: true })]),
    )
    expect(first[0]).toEqual({ key: 1, value: 'MT' })
  })

  it('deve continuar a numeração entre os módulos', () => {
    const [, second] = modulesToBuilderData(
      modules([box('P', 1), box('P', 2)], [box('P', 3)]),
    )
    expect(second[0]).toEqual({ key: 3, value: 'P' })
  })

  it('deve inserir o módulo de controle na posição fixa', () => {
    const boxes = Array.from({ length: 20 }, (_, i) => box('P', i + 1))
    const [first] = modulesToBuilderData(
      modules([...boxes, box('C', 21, { tag: 65535 })]),
    )
    expect(first[18]).toEqual({ key: 255, value: 'Control' })
    expect(first[19]).toEqual({ key: 0, value: 'merged' })
    expect(first).toHaveLength(23)
  })

  it('deve reconhecer o box de controle pelo tamanho C', () => {
    const boxes = Array.from({ length: 18 }, (_, i) => box('P', i + 1))
    const [first] = modulesToBuilderData(modules([...boxes, box('C', 19)]))
    expect(first[18]).toEqual({ key: 255, value: 'Control' })
  })

  it('deve devolver lista vazia sem módulos', () => {
    expect(modulesToBuilderData(undefined)).toEqual([])
  })
})

describe('modulesToBuilderSets', () => {
  it('deve acumular o startKey entre os módulos', () => {
    const sets = modulesToBuilderSets(
      modules([box('P', 1), box('G', 2)], [box('P', 3)]),
    )
    expect(sets[0].startKey).toBe(1)
    expect(sets[1].startKey).toBe(3)
  })

  it('não deve contar slots mesclados na numeração', () => {
    const sets = modulesToBuilderSets(modules([box('XG', 1)], [box('P', 2)]))
    expect(sets[1].startKey).toBe(2)
  })

  it('não deve contar o módulo de controle na numeração', () => {
    const boxes = Array.from({ length: 18 }, (_, i) => box('P', i + 1))
    const sets = modulesToBuilderSets(
      modules([...boxes, box('C', 19)], [box('P', 20)]),
    )
    expect(sets[1].startKey).toBe(19)
  })

  it('deve devolver lista vazia sem módulos', () => {
    expect(modulesToBuilderSets(undefined)).toEqual([])
  })
})

describe('matchesBoxesQuery', () => {
  const counts = {
    modulesCount: 2,
    boxesCount: 5,
    bySize: { P: 2, M: 3, G: 0, GG: 0, XG: 0 },
  }

  it('não deve filtrar com o texto vazio', () => {
    expect(matchesBoxesQuery(counts, '')).toBe(true)
    expect(matchesBoxesQuery(counts, '   ')).toBe(true)
  })

  it('deve casar só um número com o total de boxes', () => {
    expect(matchesBoxesQuery(counts, '5')).toBe(true)
    expect(matchesBoxesQuery(counts, '4')).toBe(false)
  })

  it('deve casar um tamanho com a quantidade descrita', () => {
    expect(matchesBoxesQuery(counts, 'p 2')).toBe(true)
    expect(matchesBoxesQuery(counts, 'P2')).toBe(true)
    expect(matchesBoxesQuery(counts, 'g 1')).toBe(false)
  })

  it('deve exigir todos os tamanhos informados', () => {
    expect(matchesBoxesQuery(counts, 'M 3, p 2')).toBe(true)
    expect(matchesBoxesQuery(counts, 'M 3, g 3')).toBe(false)
  })

  it('não deve casar texto não reconhecido', () => {
    expect(matchesBoxesQuery(counts, 'x 2')).toBe(false)
    expect(matchesBoxesQuery(counts, 'abc')).toBe(false)
  })
})
