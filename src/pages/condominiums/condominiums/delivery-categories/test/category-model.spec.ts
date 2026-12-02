import { buildTree } from '@/pages/condominiums/helpers'
import type { ICondominiumKindUnit, IDeliveryCategory, IUnitKindValueNode } from '../../../types'
import {
  assignNodes,
  changedIds,
  chipsOf,
  navigationLabel,
  ownerOf,
  removeNodes,
  setCategoryState,
  toDrafts,
  toPayload,
  uncategorizedCount,
  type Drafts
} from '../model/category-model'

const kind = (id: string, value: string, index: number): ICondominiumKindUnit => ({
  id, index, value, complementKind: { id: `ck-${id}`, value }
})

// TORRE A › 101..104; TORRE B › 101..102
const tree = buildTree(
  'Condomínio Alfa',
  [
    { id: 'a', unitKindId: 'k-torre', value: 'TORRE A', items: ['101', '102', '103', '104'].map((v) => ({ id: `a${v}`, unitKindId: 'k-apto', value: v })) },
    { id: 'b', unitKindId: 'k-torre', value: 'TORRE B', items: ['101', '102'].map((v) => ({ id: `b${v}`, unitKindId: 'k-apto', value: v })) }
  ] as IUnitKindValueNode[],
  [kind('k-torre', 'Torre', 0), kind('k-apto', 'Apartamento', 1)]
)

const category = (id: string, code: number, kindValueIds: string[] = []): IDeliveryCategory => ({
  id, code, name: `CAT ${code}`, state: 'active', referenceKind: 'ABERTA', referenceFields: [], policyId: null,
  kindValueIds, unitPaths: [], serialNumbers: []
})

const drafts = (c1: string[], c2: string[] = []): Drafts =>
  toDrafts([category('c1', 1, c1), category('c2', 2, c2)])

describe('assignNodes', () => {
  it('põe o ramo inteiro na categoria', () => {
    const result = assignNodes(drafts([]), 'c1', ['a'], tree)
    expect(result.kind).toBe('assigned')
    if (result.kind !== 'assigned') return
    expect(result.drafts.c1.kindValueIds).toEqual(['a'])
    expect(ownerOf(tree.byId.get('a103')!, result.drafts)).toBe('c1')
  })

  it('move a unidade de dentro do ramo de outra categoria, deixando os irmãos onde estavam', () => {
    const result = assignNodes(drafts(['a']), 'c2', ['a102'], tree)
    if (result.kind !== 'assigned') throw new Error('esperava assigned')
    expect(result.moved).toBe(1)
    expect(result.drafts.c1.kindValueIds.sort()).toEqual(['a101', 'a103', 'a104'])
    expect(result.drafts.c2.kindValueIds).toEqual(['a102'])
  })

  it('o ramo absorve as unidades dele que estavam soltas em outra categoria', () => {
    const result = assignNodes(drafts(['a101', 'a102'], ['b']), 'c2', ['a'], tree)
    if (result.kind !== 'assigned') throw new Error('esperava assigned')
    expect(result.drafts.c1.kindValueIds).toEqual([])
    expect(result.drafts.c2.kindValueIds.sort()).toEqual(['a', 'b'])
  })

  it('não faz nada com o que já está coberto pela mesma categoria', () => {
    expect(assignNodes(drafts(['a']), 'c1', ['a101', 'a102'], tree).kind).toBe('already')
  })

  it('aceita uma seleção de várias unidades de uma vez', () => {
    const result = assignNodes(drafts([]), 'c1', ['a101', 'a102', 'a103'], tree)
    if (result.kind !== 'assigned') throw new Error('esperava assigned')
    expect(result.drafts.c1.kindValueIds).toEqual(['a101', 'a102', 'a103'])
    expect(uncategorizedCount(tree, result.drafts)).toBe(3)
  })
})

describe('categorias e pedido', () => {
  it('inativar tira unidades e modulockers e deixa a unidade livre', () => {
    const next = setCategoryState(drafts(['a']), 'c1', 'inactive')
    expect(next.c1).toEqual({ state: 'inactive', kindValueIds: [], serialNumbers: [] })
    expect(ownerOf(tree.byId.get('a101')!, next)).toBeNull()
  })

  it('o pedido leva o estado inteiro só das categorias que mudaram', () => {
    const categories = [category('c1', 1, ['a']), category('c2', 2)]
    const saved = toDrafts(categories)
    const next = removeNodes(saved, 'c1', ['a'])
    const ids = changedIds(saved, next)
    expect(ids).toEqual(['c1'])
    expect(toPayload(categories, next, ids)).toEqual([
      { id: 'c1', name: 'CAT 1', referenceKind: 'ABERTA', policyId: null, state: 'active', kindValueIds: [], serialNumbers: [] }
    ])
  })
})

describe('rótulos', () => {
  it('navegação é o caminho comum mais o tipo da unidade', () => {
    expect(navigationLabel(['a101', 'a102'], tree)).toBe('TORRE A › APARTAMENTO')
    expect(navigationLabel(['a', 'b'], tree)).toBe('APARTAMENTO')
    expect(navigationLabel([], tree)).toBe('')
  })

  it('irmãos viram uma etiqueta só', () => {
    expect(chipsOf(['a101', 'a102', 'a103', 'b'], tree).map((chip) => chip.label)).toEqual([
      'TORRE B · 2',
      'TORRE A · 3 APARTAMENTOS'
    ])
  })
})
