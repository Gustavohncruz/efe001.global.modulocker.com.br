import { normalizeImportPhone } from '../helpers/build-import-payload'

describe('normalizeImportPhone', () => {
  it('prefixa o 55 nos comprimentos nacionais', () => {
    expect(normalizeImportPhone('(11) 99999-0000')).toBe('5511999990000')
    expect(normalizeImportPhone('1133330000')).toBe('551133330000')
  })

  it('descarta o zero à esquerda e mantém o que já vem com DDI', () => {
    expect(normalizeImportPhone('011 99999-0000')).toBe('5511999990000')
    expect(normalizeImportPhone('+55 11 99999-0000')).toBe('5511999990000')
  })
})

describe('normalizeImportPhone — o "+" nunca chega no banco', () => {
  it.each([
    '+5511999990000',
    '+55 (11) 99999-0000',
    '+55 11 99999 0000',
    '11999990000',
    '(11) 99999-0000'
  ])('%s vira 5511999990000, só dígitos', (entrada) => {
    const saida = normalizeImportPhone(entrada)

    expect(saida).toBe('5511999990000')
    expect(saida).not.toContain('+')
    expect(saida).toMatch(/^\d+$/)
  })
})
