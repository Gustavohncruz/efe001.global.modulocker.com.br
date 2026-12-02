import { getAvailableBoxesRules, isSizeDisabled } from '../transformers'

/**
 * O grid do módulo é `grid-flow-col`: 2 colunas de 14 linhas, preenchidas em
 * sequência (slots 1-14 na coluna da esquerda, 15-28 na direita). Com `N` boxes
 * livres, o slot atual é `29 - N` e o que resta na coluna atual é
 * `N > 14 ? N - 14 : N`.
 */
const remainingInColumn = (available: number) =>
  available > 14 ? available - 14 : available

const SLOTS = { P: 1, M: 2, G: 3, GG: 4, XG: 7 } as const

const allowedSizes = (available: number, isPrincipal = false) => {
  const rules = getAvailableBoxesRules(available, isPrincipal)
  return (Object.keys(SLOTS) as (keyof typeof SLOTS)[]).filter(
    (size) => !isSizeDisabled(size, rules)
  )
}

/** Estados alcançáveis a partir de um módulo vazio, seguindo as próprias regras. */
const reachable = () => {
  const seen = new Set<number>()
  const queue = [28]
  while (queue.length) {
    const available = queue.pop() as number
    if (seen.has(available) || available === 0) continue
    seen.add(available)
    allowedSizes(available).forEach((size) =>
      queue.push(available - SLOTS[size])
    )
  }
  return [...seen]
}

describe('regras de habilitação de tamanho', () => {
  it('não oferece P nas duas últimas linhas de nenhuma das colunas', () => {
    for (let available = 1; available <= 28; available++) {
      if (remainingInColumn(available) <= 2) {
        expect(allowedSizes(available)).not.toContain('P')
      }
    }
  })

  it('com 3 linhas restantes oferece P, para um M fechar a coluna', () => {
    // slot 12 da coluna 1 (N=17) e slot 26 da coluna 2 (N=3)
    expect(allowedSizes(17)).toContain('P')
    expect(allowedSizes(3)).toContain('P')
  })

  it('não oferece tamanho que atravesse a fronteira entre as colunas', () => {
    for (let available = 1; available <= 28; available++) {
      const rest = remainingInColumn(available)
      allowedSizes(available).forEach((size) =>
        expect(SLOTS[size]).toBeLessThanOrEqual(rest)
      )
    }
  })

  it('não oferece tamanho que deixaria 1 slot órfão no pé da coluna', () => {
    for (let available = 1; available <= 28; available++) {
      const rest = remainingInColumn(available)
      allowedSizes(available).forEach((size) =>
        expect(rest - SLOTS[size]).not.toBe(1)
      )
    }
  })

  it('nunca leva o usuário a um estado sem nenhum tamanho disponível', () => {
    reachable().forEach((available) =>
      expect(allowedSizes(available).length).toBeGreaterThan(0)
    )
  })

  it('oferece todo tamanho que cabe sem deixar órfã — XG e última linha à parte', () => {
    for (let available = 1; available <= 28; available++) {
      const rest = remainingInColumn(available)
      const expected = (['P', 'M', 'G', 'GG'] as const).filter(
        (size) =>
          SLOTS[size] <= rest &&
          rest - SLOTS[size] !== 1 &&
          !(size === 'P' && rest === 1)
      )
      expect(allowedSizes(available).filter((s) => s !== 'XG')).toEqual(expected)
    }
  })

  it('o XG só entra ocupando exatamente meia coluna', () => {
    for (let available = 1; available <= 28; available++) {
      const canXG = allowedSizes(available).includes('XG')
      expect(canXG).toBe(remainingInColumn(available) === 7)
    }
  })

  it('no módulo principal, força a controladora quando restam 8 a 10 boxes', () => {
    for (const available of [8, 9, 10]) {
      const rules = getAvailableBoxesRules(available, true)
      expect(allowedSizes(available, true)).toEqual([])
      expect(isSizeDisabled('Control', rules)).toBe(false)
    }
  })

  it('não oferece a controladora fora do módulo principal nem onde ela não cabe', () => {
    for (let available = 1; available <= 28; available++) {
      const rest = remainingInColumn(available)
      expect(
        isSizeDisabled('Control', getAvailableBoxesRules(available, false))
      ).toBe(true)
      if (rest < 3 || rest - 3 === 1) {
        expect(
          isSizeDisabled('Control', getAvailableBoxesRules(available, true))
        ).toBe(true)
      }
    }
  })
})
