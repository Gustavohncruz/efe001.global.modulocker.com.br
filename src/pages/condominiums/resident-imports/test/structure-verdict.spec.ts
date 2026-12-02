import type { IPlanStructure } from '../../types'
import { structureVerdict } from '../helpers/structure-verdict'

const structure = (over: Partial<IPlanStructure> = {}): IPlanStructure => ({
  seeded: true,
  required: [{ kindId: 'k1', name: 'QUADRA' }],
  provided: ['QUADRA'],
  missing: [],
  unknown: [],
  incompleteRows: 0,
  ...over
})

describe('structureVerdict', () => {
  it('condomínio sem estrutura manda cadastrar antes de importar', () => {
    expect(structureVerdict(structure({ seeded: false, required: [] }))).toBe(
      'O condomínio não tem níveis de unidade cadastrados. Cadastre a estrutura antes de importar.'
    )
  })

  it('nível ausente na planilha vira frase com o nome do nível', () => {
    expect(structureVerdict(structure({ missing: ['QUADRA'] }))).toBe(
      'A planilha não traz QUADRA, que o condomínio exige na unidade.'
    )
  })

  it('dois níveis ausentes saem com "e" entre eles', () => {
    expect(structureVerdict(structure({ missing: ['QUADRA', 'BLOCO'] }))).toBe(
      'A planilha não traz QUADRA e BLOCO, que o condomínio exige na unidade.'
    )
  })

  it('três níveis ausentes saem com vírgula e "e"', () => {
    expect(
      structureVerdict(structure({ missing: ['QUADRA', 'BLOCO', 'TORRE'] }))
    ).toBe(
      'A planilha não traz QUADRA, BLOCO e TORRE, que o condomínio exige na unidade.'
    )
  })

  it('a coluna ausente pesa mais que a linha solta', () => {
    expect(
      structureVerdict(structure({ missing: ['QUADRA'], incompleteRows: 4 }))
    ).toContain('não traz QUADRA')
  })

  it('linha solta concorda em número', () => {
    expect(structureVerdict(structure({ incompleteRows: 1 }))).toBe(
      '1 linha está sem um dos níveis da unidade.'
    )
    expect(structureVerdict(structure({ incompleteRows: 7 }))).toBe(
      '7 linhas estão sem um dos níveis da unidade.'
    )
  })

  it('nível desconhecido avisa que o valor é ignorado', () => {
    expect(structureVerdict(structure({ unknown: ['TORRE'] }))).toBe(
      'A planilha traz TORRE, que o condomínio não conhece — esses valores são ignorados.'
    )
  })

  it('estrutura que bate não gera frase', () => {
    expect(structureVerdict(structure())).toBeUndefined()
  })

  it('plano ainda sem diagnóstico não gera frase', () => {
    expect(structureVerdict(undefined)).toBeUndefined()
  })
})
