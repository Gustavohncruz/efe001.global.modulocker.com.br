import { buildTree } from '@/pages/condominiums/helpers'
import type { ICondominiumKindUnit, IReferenceField, IUnitKindValueNode } from '../../../types'
import { changedInstallations, scopeStatus, toDrafts } from '../model/category-model'
import { categoryLeaves, normalizeCadastral, normalizeReference, referenceProblems } from '../model/reference-model'
import { changedRules, defaultPolicyRules, RULE_ROWS } from '@/pages/condominiums/helpers'

const kind = (id: string, value: string, index: number): ICondominiumKindUnit => ({
  id, index, value, complementKind: { id: `ck-${id}`, value }
})

// TORRE A › 0205, 1203; TORRE B › 205
const tree = buildTree(
  'Condomínio Alfa',
  [
    { id: 'a', unitKindId: 'k-torre', value: 'TORRE A', items: ['0205', '1203'].map((v) => ({ id: `a${v}`, unitKindId: 'k-apto', value: v })) },
    { id: 'b', unitKindId: 'k-torre', value: 'TORRE B', items: [{ id: 'b205', unitKindId: 'k-apto', value: '205' }] }
  ] as IUnitKindValueNode[],
  [kind('k-torre', 'TORRE', 0), kind('k-apto', 'APARTAMENTO', 1)]
)
const levels = ['TORRE', 'APARTAMENTO']
const numeric: IReferenceField[] = [{ label: null, kind: 'NUMERICO', stripLeadingZeros: true, prefix: null }]

describe('Referência da Categoria', () => {
  it('normaliza como o servidor: caixa alta, sem acento e sem caractere especial', () => {
    expect(normalizeCadastral("  Térreo  Sant'Ana ")).toBe('TERREO SANTANA')
    expect(normalizeReference(['0205'], numeric)).toEqual({ reference: '205' })
    expect(normalizeReference(['205A'], numeric, ['APTO'])).toEqual({ error: 'APTO deve ser numérico' })
  })

  it('aponta a referência repetida entre torres na mesma categoria (RN-009)', () => {
    const leaves = categoryLeaves(tree, ['a', 'b'], numeric, levels)
    expect(leaves.map((leaf) => leaf.reference)).toEqual(['205', '1203', '205'])
    expect(referenceProblems(leaves)).toEqual(['referência 205 repetida em TORRE A › 0205 e TORRE B › 205'])
    expect(referenceProblems(categoryLeaves(tree, ['a'], numeric, levels))).toEqual([])
  })
})

describe('Escopo e Ponto de Instalação', () => {
  const category = (id: string, code: number, serialNumbers: string[]) => ({
    id, code, name: `C${code}`, state: 'active' as const, referenceKind: 'ABERTA' as const, referenceFields: [],
    policyId: null, kindValueIds: [], unitPaths: [], serialNumbers
  })

  it('SET opera com ponto de instalação e categoria; categoria sem SET em operação fica sem cobertura', () => {
    const drafts = toDrafts([category('c1', 1, ['SET-01']), category('c2', 2, ['SET-02'])])
    const status = scopeStatus(
      [{ serialNumber: 'SET-01', state: 'active' }, { serialNumber: 'SET-02', state: 'active' }, { serialNumber: 'SET-03', state: 'active' }],
      drafts,
      { 'SET-01': 'HALL TORRE A', 'SET-02': '', 'SET-03': 'GARAGEM' }
    )
    expect([...status.operational]).toEqual(['SET-01'])
    expect(status.uncovered).toEqual(['c2'])
    expect(status.withoutPoint).toEqual(['SET-02'])
    expect(status.withoutCategory).toEqual(['SET-03'])
  })

  it('manda só o ponto que mudou, vazio como nulo', () => {
    expect(changedInstallations({ 'SET-01': 'HALL', 'SET-02': 'X' }, { 'SET-01': 'HALL', 'SET-02': ' ' }))
      .toEqual([{ serialNumber: 'SET-02', installationPoint: null }])
  })
})

describe('Regras da Política', () => {
  it('muda uma regra sem tocar nas outras e só manda a Política alterada', () => {
    const saved = { p1: defaultPolicyRules(), p2: defaultPolicyRules() }
    const whatsapp = RULE_ROWS.find((row) => row.key === 'whatsapp.allowed')
    if (whatsapp?.kind !== 'allowed') throw new Error('linha não encontrada')

    const next = whatsapp.set(saved.p2, false)
    expect(next.whatsapp.allowed).toBe(false)
    expect(next.app).toEqual(saved.p2.app)
    expect(changedRules(saved, { ...saved, p2: next })).toEqual([{ policyId: 'p2', rules: next }])

    const approval = RULE_ROWS.find((row) => row.key === 'whatsapp.firstAssociation')
    expect(approval?.kind === 'approval' && approval.enabled(next)).toBe(false)
  })
})
