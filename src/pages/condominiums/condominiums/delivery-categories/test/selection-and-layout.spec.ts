import { buildTree } from '@/pages/condominiums/helpers'
import type { ICondominiumKindUnit, IUnitKindValueNode } from '../../../types'
import { emptySelection, select } from '../model/selection-model'
import { LEAF_LABEL_SCALE, T, fitView, layoutTree, toWorld, zoomAt } from '../model/tree-layout'

const kind = (id: string, value: string, index: number): ICondominiumKindUnit => ({
  id, index, value, complementKind: { id: `ck-${id}`, value }
})

const apts = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i + 1}`, unitKindId: 'k-apto', value: String(i + 1) }))

// TORRE A com 300 apartamentos; TORRE B com 12
const tree = buildTree(
  'Condomínio Alfa',
  [
    { id: 'a', unitKindId: 'k-torre', value: 'TORRE A', items: apts('a', 300) },
    { id: 'b', unitKindId: 'k-torre', value: 'TORRE B', items: apts('b', 12) }
  ] as IUnitKindValueNode[],
  [kind('k-torre', 'Torre', 0), kind('k-apto', 'Apartamento', 1)]
)

describe('select', () => {
  it('Shift seleciona o intervalo entre irmãos', () => {
    const first = select(emptySelection, 'a10', 'single', tree)
    const range = select(first, 'a14', 'range', tree)
    expect(range.ids).toEqual(['a10', 'a11', 'a12', 'a13', 'a14'])
  })

  it('Ctrl alterna um nó sem perder os outros', () => {
    let selection = select(emptySelection, 'a1', 'single', tree)
    selection = select(selection, 'a3', 'toggle', tree)
    selection = select(selection, 'a1', 'toggle', tree)
    expect(selection.ids).toEqual(['a3'])
  })

  it('outro pai recomeça a seleção', () => {
    const first = select(select(emptySelection, 'a1', 'single', tree), 'a5', 'range', tree)
    expect(select(first, 'b2', 'range', tree).ids).toEqual(['b2'])
  })
})

describe('layoutTree', () => {
  const layout = layoutTree(tree)
  const overlap = (a: { x: number; y: number; w: number; h: number }, b: typeof a) =>
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

  it('desenha todas as unidades como células pequenas em grade', () => {
    const leaves = layout.nodes.filter((placed) => placed.type === 'leaf')
    expect(leaves).toHaveLength(312)
    expect(leaves.every((leaf) => leaf.w === T.CELL_W && leaf.h === T.CELL_H)).toBe(true)
  })

  it('nada se sobrepõe', () => {
    for (let i = 0; i < layout.nodes.length; i++) {
      for (let j = i + 1; j < layout.nodes.length; j++) {
        expect(overlap(layout.nodes[i], layout.nodes[j])).toBe(false)
      }
    }
  })

  it('abre encaixado, pequeno demais para o rótulo das unidades', () => {
    const view = fitView(layout, 800, 520)
    expect(layout.width * view.scale).toBeLessThanOrEqual(800)
    expect(view.scale).toBeLessThan(LEAF_LABEL_SCALE)
  })

  it('o zoom mantém parado o ponto sob o ponteiro', () => {
    const view = fitView(layout, 800, 520)
    const before = toWorld(view, 300, 200)
    const after = toWorld(zoomAt(view, 2, 300, 200), 300, 200)
    expect(after.x).toBeCloseTo(before.x)
    expect(after.y).toBeCloseTo(before.y)
  })
})
