import type { IResourceDetail } from '../../types'
import { blockedParentIds, toInheritedItems } from '../transformers/resource-tree'

const resources = [
  { id: 'a', parent: null },
  { id: 'b', parent: { id: 'a', name: 'A' } },
  { id: 'c', parent: { id: 'b', name: 'B' } },
  { id: 'd', parent: null }
]

describe('blockedParentIds', () => {
  it('bloqueia o próprio resource e todos os descendentes', () => {
    expect([...blockedParentIds(resources, 'a')].sort()).toEqual(['a', 'b', 'c'])
  })

  it('não bloqueia nada na criação', () => {
    expect(blockedParentIds(resources).size).toBe(0)
  })
})

describe('toInheritedItems', () => {
  const grandparent = { id: 'avo', name: 'Avo' }
  const parent = {
    id: 'pai',
    name: 'Pai',
    routes: [{ id: 'r1', service: 's', method: 'GET', path: '/a', removed: false }],
    pages: [{ id: 'p1', name: 'Página', path: '/a' }],
    roles: [],
    inherited: {
      routes: [],
      pages: [{ id: 'p2', name: 'Outra', path: '/b', from: grandparent }],
      roles: [{ id: 'x1', name: 'Role', description: '', from: grandparent }]
    }
  } as unknown as IResourceDetail

  it('sem pai não herda nada', () => {
    expect(toInheritedItems()).toEqual({ routes: [], pages: [], roles: [] })
  })

  it('soma os itens do pai ao que ele já herda, mantendo a origem de cada um', () => {
    const inherited = toInheritedItems(parent)

    expect(inherited.routes.map((item) => [item.id, item.from.name])).toEqual([
      ['r1', 'Pai']
    ])
    expect(inherited.pages.map((item) => [item.id, item.from.name])).toEqual([
      ['p2', 'Avo'],
      ['p1', 'Pai']
    ])
    expect(inherited.roles.map((item) => [item.id, item.from.name])).toEqual([
      ['x1', 'Avo']
    ])
  })
})
