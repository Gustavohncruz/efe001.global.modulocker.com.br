import { buildTree, coveredCount, linkNode, pathLabel, plural, uncoveredGroups, unitsLabel } from '@/pages/condominiums/helpers'
import { cabinetWidth, layoutBoard } from '../board/board-layout'
import type { ICondominiumKindUnit, IUnitKindValueNode } from '../../../types'

const kind = (id: string, value: string, index: number): ICondominiumKindUnit => ({
  id, index, value, complementKind: { id: `ck-${id}`, value }
})

let seq = 0
const node = (unitKindId: string, value: string, items?: IUnitKindValueNode[]): IUnitKindValueNode => ({
  id: `kv-${++seq}`, unitKindId, value, items
})
const apts = (floors: number, perFloor: number) =>
  Array.from({ length: floors * perFloor }, (_, i) =>
    node('k-apto', `${Math.floor(i / perFloor) + 1}0${(i % perFloor) + 1}`))

const twoLevels = () => {
  seq = 0
  return buildTree(
    'Residencial Jardins',
    [node('k-bloco', 'A', apts(8, 4)), node('k-bloco', 'B', apts(8, 4)), node('k-bloco', 'C', apts(2, 3))],
    [kind('k-bloco', 'Bloco', 0), kind('k-apto', 'Apartamento', 1)]
  )
}

const threeLevels = (towers: number, blocks: number) => {
  seq = 0
  return buildTree(
    'Parque das Águas',
    Array.from({ length: towers }, (_, t) =>
      node('k-torre', String(t + 1), Array.from({ length: blocks }, (_, b) =>
        node('k-bloco', String.fromCharCode(65 + b), apts(4, 4))))),
    [kind('k-torre', 'Torre', 0), kind('k-bloco', 'Bloco', 1), kind('k-apto', 'Apartamento', 2)]
  )
}

const overlap = (a: { x: number; y: number; w: number; h: number }, b: typeof a) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('board-model', () => {
  it('monta a árvore com o grupo do último nível e a contagem', () => {
    const tree = twoLevels()
    const blocoA = tree.root.children[0]

    expect(tree.total).toBe(70)
    expect(blocoA.kind).toBe('Bloco')
    expect(blocoA.group).toMatchObject({ kind: 'Apartamento' })
    expect(blocoA.group?.values).toHaveLength(32)
    expect(pathLabel(blocoA)).toBe('Bloco A')
    expect(unitsLabel(blocoA)).toBe('32 apartamentos')
    expect(tree.flat).toBe(false)
  })

  it('condomínio de um nível só não tem o que dividir', () => {
    seq = 0
    const tree = buildTree('Vila', [node('k-casa', '01'), node('k-casa', '02')], [kind('k-casa', 'Casa', 0)])
    expect(tree.flat).toBe(true)
    expect(tree.total).toBe(2)
  })

  it('plural dos nomes de nível', () => {
    expect(plural('Apartamento')).toBe('APARTAMENTOS')
    expect(plural('Casa')).toBe('CASAS')
    expect(plural('Andar')).toBe('ANDARES')
    expect(plural('Box')).toBe('BOXS')
  })

  it('vincular: já vinculado, atendido pelo ancestral, ou absorve os de baixo', () => {
    const tree = threeLevels(2, 2)
    const torre1 = tree.root.children[0]
    const blocoA = torre1.children[0]
    const blocoB = torre1.children[1]

    expect(linkNode([blocoA.id], blocoA, tree)).toEqual({ kind: 'already' })
    expect(linkNode([torre1.id], blocoA, tree)).toEqual({ kind: 'covered', by: torre1 })

    const result = linkNode([blocoA.id, blocoB.id], torre1, tree)
    expect(result.kind).toBe('added')
    if (result.kind === 'added') {
      expect(result.links).toEqual([torre1.id])
      expect(result.absorbed.map((n) => n.id)).toEqual([blocoA.id, blocoB.id])
    }
  })

  it('conta o que cada modulocker atende e o que fica sem nenhum', () => {
    const tree = twoLevels()
    const [a, b, c] = tree.root.children

    expect(coveredCount([], tree)).toBe(70)
    expect(coveredCount([a.id, c.id], tree)).toBe(38)
    expect(uncoveredGroups(tree, [[a.id], [b.id]]).map((n) => n.value)).toEqual(['C'])
    expect(uncoveredGroups(tree, [[a.id], []])).toEqual([])
  })
})

describe('board-layout', () => {
  it('nós da mesma linha e colunas de modulocker não se sobrepõem', () => {
    const tree = threeLevels(3, 4)
    const torre1 = tree.root.children[0]
    const layout = layoutBoard(
      tree,
      [{ serialNumber: 'ML-1', modules: 2 }, { serialNumber: 'ML-2', modules: 6 }, { serialNumber: 'ML-3', modules: 1 }],
      { 'ML-1': [torre1.id], 'ML-2': [], 'ML-3': [torre1.children[0].id, tree.root.children[2].id] },
      800
    )

    for (let i = 0; i < layout.nodes.length; i++) {
      for (let j = i + 1; j < layout.nodes.length; j++) {
        expect(overlap(layout.nodes[i], layout.nodes[j])).toBe(false)
      }
    }
    for (let i = 1; i < layout.lockers.length; i++) {
      const prev = layout.lockers[i - 1]
      expect(layout.lockers[i].x).toBeGreaterThanOrEqual(prev.x + prev.w)
    }
    for (const column of layout.lockers) {
      expect(column.w).toBeGreaterThanOrEqual(column.mini.w)
      expect(column.w).toBeGreaterThanOrEqual(cabinetWidth(column.modules))
      expect(column.y).toBeGreaterThan(layout.dividerY)
    }
  })

  it('árvore larga deixa o quadro maior que a tela, para rolar na horizontal', () => {
    const tree = threeLevels(4, 6)
    const layout = layoutBoard(tree, [{ serialNumber: 'ML-1', modules: 1 }], {}, 1024)

    expect(layout.width).toBeGreaterThan(1024)
    const right = Math.max(...layout.nodes.map((n) => n.x + n.w))
    const left = Math.min(...layout.nodes.map((n) => n.x))
    expect(left).toBeGreaterThanOrEqual(0)
    expect(right).toBeLessThanOrEqual(layout.width)
  })

  it('mini grafo do nó de cima mostra até três filhos e o resto como +N', () => {
    const tree = threeLevels(1, 5)
    const torre1 = tree.root.children[0]
    const layout = layoutBoard(tree, [{ serialNumber: 'ML-1', modules: 1 }], { 'ML-1': [torre1.id] }, 1024)
    const mini = layout.lockers[0].mini

    expect(mini.nodes.filter((n) => n.type === 'node' && !n.root)).toHaveLength(3)
    expect(mini.nodes.find((n) => n.type === 'more')?.count).toBe(2)
    expect(mini.nodes.filter((n) => n.type === 'group')).toHaveLength(3)
  })
})
