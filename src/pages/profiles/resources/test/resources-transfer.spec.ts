import {
  orderParentsFirst,
  parseTransferFile,
  resolveTransferItem,
  toTransferFile
} from '../transformers/resources-transfer'
import type { IResourceDetail, IResourceTransferItem } from '../../types'

const item = (
  name: string,
  parent: string | null = null,
  extra: Partial<IResourceTransferItem> = {}
): IResourceTransferItem => ({
  name,
  description: `${name} desc`,
  parent,
  routes: [],
  pages: [],
  roles: [],
  uiSettings: null,
  ...extra
})

const detail = (
  name: string,
  parent: string | null = null
): IResourceDetail => ({
  id: `${name}-id`,
  name,
  description: `${name} desc`,
  state: 'active',
  parent: parent ? { id: `${parent}-id`, name: parent } : null,
  routes: [
    {
      id: 'e1',
      service: 'ews002',
      method: 'GET',
      path: 'resources/search',
      removed: false
    }
  ],
  pages: [{ id: 'p1', name: 'Perfis#Resources', path: 'profile/resources' }],
  roles: [{ id: 'r1', name: 'READ_MODULOCKER', description: '' }],
  uiSettings: null,
  inherited: {
    routes: [
      {
        id: 'e9',
        service: 'ews002',
        method: 'GET',
        path: 'herdado',
        removed: false,
        from: { id: 'x', name: 'X' }
      }
    ],
    pages: [],
    roles: []
  }
})

describe('resources-transfer', () => {
  it('ordena cada pai antes dos filhos', () => {
    const ordered = orderParentsFirst([
      item('Neto', 'Filho'),
      item('Filho', 'Pai'),
      item('Pai'),
      item('Solto', 'ForaDoArquivo')
    ])

    expect(ordered.map((entry) => entry.name)).toEqual([
      'Pai',
      'Filho',
      'Neto',
      'Solto'
    ])
  })

  it('não entra em laço com ciclo no arquivo', () => {
    const ordered = orderParentsFirst([item('A', 'B'), item('B', 'A')])

    expect(ordered.map((entry) => entry.name).sort()).toEqual(['A', 'B'])
  })

  it('exporta só os itens próprios, por chave natural', () => {
    const file = toTransferFile([detail('Filho', 'Pai'), detail('Pai')])

    expect(file.version).toBe(1)
    expect(file.resources.map((entry) => entry.name)).toEqual(['Pai', 'Filho'])
    expect(file.resources[1]).toEqual({
      name: 'Filho',
      description: 'Filho desc',
      parent: 'Pai',
      routes: ['ews002 GET resources/search'],
      pages: ['profile/resources'],
      roles: ['READ_MODULOCKER'],
      uiSettings: null
    })
  })

  it('recusa arquivo fora do formato', () => {
    expect(() => parseTransferFile('{"resources":[]}')).toThrow()
    expect(() => parseTransferFile('não é json')).toThrow()
    expect(() =>
      parseTransferFile(
        JSON.stringify({ version: 1, resources: [{ name: 'A' }] })
      )
    ).toThrow()
  })

  it('aceita o arquivo exportado', () => {
    const file = toTransferFile([detail('Pai')])

    expect(parseTransferFile(JSON.stringify(file))).toEqual(file)
  })

  it('resolve por chave natural e lista o que falta no destino', () => {
    const resolved = resolveTransferItem(
      item('Filho', 'Pai', {
        routes: ['ews002 GET a', 'ews002 GET inexistente'],
        pages: ['profile/resources'],
        roles: ['MANAGE_MODULOCKER', 'ROLE_X']
      }),
      {
        routes: new Map([['ews002 GET a', 'e-a']]),
        pages: new Map([['profile/resources', 'p-r']]),
        roles: new Map([['MANAGE_MODULOCKER', 'r-m']]),
        resources: new Map([['Pai', 'pai-id']])
      }
    )

    expect(resolved.payload).toEqual({
      name: 'Filho',
      description: 'Filho desc',
      parentId: 'pai-id',
      routes: ['e-a'],
      pages: ['p-r'],
      roles: ['r-m'],
      uiSettings: null
    })
    expect(resolved.missing).toEqual(['rota ews002 GET inexistente', 'role ROLE_X'])
  })

  it('aponta o pai que não existe no destino', () => {
    const resolved = resolveTransferItem(item('Filho', 'Pai'), {
      routes: new Map(),
      pages: new Map(),
      roles: new Map(),
      resources: new Map()
    })

    expect(resolved.payload.parentId).toBeNull()
    expect(resolved.missing).toEqual(['resource pai Pai'])
  })
})
