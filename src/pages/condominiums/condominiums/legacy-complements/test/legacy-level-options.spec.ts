import { legacyLevelOptions } from '../helpers'

const kind = (id: number, name: string, values: string[], freeText = false) =>
  ({ id, name, values, freeText }) as never

describe('legacyLevelOptions', () => {
  it('deixa o último complemento sem opções, para ser digitado', () => {
    const levels = legacyLevelOptions([
      kind(1, 'Bloco', ['A', 'B']),
      kind(2, 'Apto', ['101', '102'])
    ])

    expect(levels[0].options).toHaveLength(2)
    expect(levels[1].options).toEqual([])
  })

  it('mantém digitado o nível intermediário de texto livre', () => {
    const levels = legacyLevelOptions([
      kind(1, 'Torre', ['1'], true),
      kind(2, 'Sala', ['10'])
    ])

    expect(levels[0].options).toEqual([])
    expect(levels[1].options).toEqual([])
  })
})
