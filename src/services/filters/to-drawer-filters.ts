import type { IFilter } from '@/types/common'

/**
 * Descritor publicado pelos recursos de busca do ec025 em `/…/search/filters`:
 * quais atributos o índice aceita, com que operadores e como cada valor de enum
 * é rotulado.
 */
interface ISearchDescriptorFilter {
  attribute: string
  label: string
  type: 'keyword' | 'text' | 'number' | 'date' | 'boolean'
  operators: string[]
  enumValues?: string[]
  humanize?: Record<string, string>
  orderable?: boolean
}

interface ISearchDescriptor {
  filters: ISearchDescriptorFilter[]
  orders: { attribute: string; label: string }[]
  /**
   * A ordenação com que a listagem abre, quando o recurso a declara (o
   * `/legacy-delivery/filters` declara). Sem ela vale `createdAt` crescente.
   */
  defaultOrder?: { attribute: string; direction: 'asc' | 'desc' }
}

interface IDrawerFilters {
  filters: IFilter[]
  orders: { attribute: string; label: string; ordenation: string }[]
}

interface ToDrawerFiltersOptions {
  /**
   * Cadastro de onde saem as opções de um atributo de referência (o descritor
   * diz o tipo e os operadores, não de onde vem a lista).
   */
  references?: Record<
    string,
    { path: string; showAttribute: string; useAttribute: string }
  >
  /** Texto do campo de busca — o descritor não descreve a busca textual. */
  searchLabel?: string
}

const drawerType = (filter: ISearchDescriptorFilter) => {
  if (filter.enumValues?.length) return 'enum'
  if (filter.type === 'number' || filter.type === 'date') return filter.type
  if (filter.type === 'boolean') return 'boolean'
  return 'string'
}

/**
 * O operador que o drawer grava no filtro ativo — ele usa sempre o primeiro da
 * lista. Em campo de texto o `like` é o que o operador espera (buscar por parte
 * do serial); nos demais vale o `eq`.
 */
const mainOperator = (filter: ISearchDescriptorFilter) => {
  if (drawerType(filter) === 'string' && filter.operators.includes('like'))
    return 'like'

  return filter.operators.includes('eq') ? 'eq' : filter.operators[0]
}

const ORDER_LABELS: [string, string][] = [
  ['asc', 'menor para maior'],
  ['desc', 'maior para menor']
]

/**
 * Traduz o descritor de busca do ec025 para o formato que o drawer de filtros
 * consome (o mesmo que o `/…/filters` do ec018 devolve).
 *
 * Os dois catálogos descrevem a mesma coisa com nomes diferentes: no ec025 o
 * tipo `keyword` com `enumValues` é o `enum` do drawer, os rótulos dos valores
 * vêm de `humanize` (e não de `enumLabels`), a lista de operadores é ordenada
 * por preferência e as ordenações vêm sem a direção, que aqui vira um par
 * crescente/decrescente por atributo. A primeira da lista é a com que a
 * listagem abre (o `SortBy` aplica `orders[0]`): a `defaultOrder` do
 * descritor quando ele declara, senão `createdAt` decrescente.
 *
 * @param descriptor resposta crua de `/…/search/filters`
 * @returns `{ filters, orders }` no formato do drawer; vazio quando o descritor
 * ainda não chegou
 */
const toDrawerFilters = (
  descriptor: ISearchDescriptor | undefined,
  { references = {}, searchLabel }: ToDrawerFiltersOptions = {}
): IDrawerFilters => {
  const filters: IFilter[] = (descriptor?.filters ?? []).map((filter) => {
    const type = drawerType(filter)
    const operator = mainOperator(filter)
    const reference = references[filter.attribute]

    return {
      attribute: filter.attribute,
      label: filter.label,
      type,
      operators: [
        operator,
        ...filter.operators.filter((item) => item !== operator)
      ],
      mainOperator: operator,
      enumValues: filter.enumValues ?? [],
      enumLabels: (filter.enumValues ?? []).map(
        (value) => filter.humanize?.[value] ?? value
      ),
      ...(reference && { isLink: true, subFilterSettings: reference })
    }
  })

  if (searchLabel && filters.length)
    filters.push({
      attribute: 'query',
      label: searchLabel,
      type: 'string',
      operators: 'search',
      enumValues: [],
      enumLabels: []
    })

  const initial = descriptor?.defaultOrder ?? {
    attribute: 'createdAt',
    direction: 'desc'
  }

  const declared = descriptor?.orders ?? []
  const sorted = [
    ...declared.filter((order) => order.attribute === initial.attribute),
    ...declared.filter((order) => order.attribute !== initial.attribute)
  ]

  const orders = sorted.flatMap((order) => {
    const labels =
      order.attribute === initial.attribute && initial.direction === 'desc'
        ? [...ORDER_LABELS].reverse()
        : ORDER_LABELS

    return labels.map(([ordenation, suffix]) => ({
      attribute: order.attribute,
      label: `${order.label} (${suffix})`,
      ordenation
    }))
  })

  return { filters, orders }
}

export { toDrawerFilters }
export type { IDrawerFilters, ISearchDescriptor, ISearchDescriptorFilter }
