import { toDrawerFilters, type ISearchDescriptor } from './to-drawer-filters'

const descriptor: ISearchDescriptor = {
  filters: [
    {
      attribute: 'serialNumber',
      label: 'Número de série',
      type: 'keyword',
      operators: ['eq', 'in', 'like']
    },
    {
      attribute: 'state',
      label: 'Status',
      type: 'keyword',
      operators: ['eq', 'in'],
      enumValues: ['0', '1'],
      humanize: { '0': 'Ativo', '1': 'Inativo' }
    },
    {
      attribute: 'activated',
      label: 'Ativado',
      type: 'boolean',
      operators: ['eq']
    },
    {
      attribute: 'mlGroupId',
      label: 'Grupo',
      type: 'keyword',
      operators: ['eq', 'in']
    }
  ],
  orders: [
    { attribute: 'serialNumber', label: 'Número de série' },
    { attribute: 'createdAt', label: 'Cadastrado em' }
  ]
}

const filterOf = (attribute: string) =>
  toDrawerFilters(descriptor).filters.find(
    (filter) => filter.attribute === attribute
  )

describe('toDrawerFilters', () => {
  it('devolve vazio quando o descritor ainda não chegou', () => {
    expect(toDrawerFilters(undefined)).toEqual({ filters: [], orders: [] })
  })

  it('trata o campo de texto com `like` na frente, para busca parcial', () => {
    expect(filterOf('serialNumber')).toMatchObject({
      type: 'string',
      mainOperator: 'like',
      operators: ['like', 'eq', 'in']
    })
  })

  it('vira enum quando o descritor enumera valores, com os rótulos humanizados', () => {
    expect(filterOf('state')).toMatchObject({
      type: 'enum',
      mainOperator: 'eq',
      enumValues: ['0', '1'],
      enumLabels: ['Ativo', 'Inativo']
    })
  })

  it('mantém o booleano como booleano', () => {
    expect(filterOf('activated')).toMatchObject({
      type: 'boolean',
      mainOperator: 'eq'
    })
  })

  it('liga o atributo de referência ao cadastro que lista as opções', () => {
    const { filters } = toDrawerFilters(descriptor, {
      references: {
        mlGroupId: {
          path: '/mlgroups',
          showAttribute: 'ownerDescription',
          useAttribute: 'id'
        }
      }
    })

    expect(
      filters.find((filter) => filter.attribute === 'mlGroupId')
    ).toMatchObject({
      isLink: true,
      subFilterSettings: {
        path: '/mlgroups',
        showAttribute: 'ownerDescription',
        useAttribute: 'id'
      }
    })
  })

  it('acrescenta a entrada de busca textual, que o descritor não descreve', () => {
    const { filters } = toDrawerFilters(descriptor, {
      searchLabel: 'Pesquisa por número de série'
    })

    expect(filters.at(-1)).toMatchObject({
      operators: 'search',
      label: 'Pesquisa por número de série'
    })
  })

  it('não acrescenta a busca textual quando não há filtro algum', () => {
    expect(
      toDrawerFilters(
        { filters: [], orders: [] },
        { searchLabel: 'Pesquisa por número de série' }
      ).filters
    ).toEqual([])
  })

  it('expande cada ordenação em crescente e decrescente, com createdAt decrescente na frente', () => {
    expect(toDrawerFilters(descriptor).orders).toEqual([
      {
        attribute: 'createdAt',
        label: 'Cadastrado em (maior para menor)',
        ordenation: 'desc'
      },
      {
        attribute: 'createdAt',
        label: 'Cadastrado em (menor para maior)',
        ordenation: 'asc'
      },
      {
        attribute: 'serialNumber',
        label: 'Número de série (menor para maior)',
        ordenation: 'asc'
      },
      {
        attribute: 'serialNumber',
        label: 'Número de série (maior para menor)',
        ordenation: 'desc'
      }
    ])
  })

  it('abre na ordenação que o descritor declara, com a direção dele na frente', () => {
    const orders = toDrawerFilters({
      ...descriptor,
      defaultOrder: { attribute: 'createdAt', direction: 'asc' }
    }).orders

    expect(
      orders.map(({ attribute, ordenation }) => [attribute, ordenation])
    ).toEqual([
      ['createdAt', 'asc'],
      ['createdAt', 'desc'],
      ['serialNumber', 'asc'],
      ['serialNumber', 'desc']
    ])
  })

  it('a ordenação declarada vai para a frente mesmo sem ser createdAt', () => {
    const [first] = toDrawerFilters({
      ...descriptor,
      defaultOrder: { attribute: 'serialNumber', direction: 'asc' }
    }).orders

    expect(first).toMatchObject({
      attribute: 'serialNumber',
      ordenation: 'asc'
    })
  })
})
