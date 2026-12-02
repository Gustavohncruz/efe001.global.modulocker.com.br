/* eslint-disable @typescript-eslint/no-explicit-any */

import dayjs from 'dayjs'

/** Opção de um filtro de seleção (select, pílula, etc.). */
interface FilterOption {
  label: string
  value: string
}

/** Filtro aplicado, exibido como chip removível no rodapé do painel. */
interface ActiveChip {
  id: string
  label: string
  onRemove: () => void
}

/** O que o helper precisa do descritor de `/filters` para montar um campo. */
interface DrawerFilter {
  attribute: string
  type: string
  operators: string[] | 'search'
}

/** Valor gravado no filtro ativo — `between` trafega como par [início, fim]. */
type FilterValue = string | string[]

/**
 * Monta a chave usada no filtro ativo (ex.: `uf[eq]`) — o formato que o
 * serviço converte no corpo/query do request.
 */
const filterKey = (attribute: string, operator: string) =>
  `${attribute}[${operator}]`

/** Remove um conjunto de chaves de um objeto de filtros, sem mutar o original. */
const omitKeys = (obj: Record<string, any>, keys: string[]) => {
  const set = new Set(keys)
  return Object.fromEntries(
    Object.entries(obj).filter(([key]) => !set.has(key))
  )
}

/**
 * Extrai [início, fim] de um valor `between`, aceitando tanto o array atual
 * quanto a string "início,fim" legada (de deep-links antigos).
 */
const betweenParts = (value: unknown): [string?, string?] => {
  if (Array.isArray(value)) return [value[0], value[1]]
  const [start, end] = String(value ?? '').split(',')
  return [start, end]
}

/** Rótulo de uma opção pelo valor, caindo no próprio valor quando desconhecido. */
const optionLabel = (options: FilterOption[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value

/** Date → 'YYYY-MM-DD' (formato aceito pelo `DatePicker`). */
const toYmd = (date?: Date) => (date ? dayjs(date).format('YYYY-MM-DD') : '')

/** 'YYYY-MM-DD' → Date (null quando vazio). */
const fromYmd = (ymd: string): Date | null => (ymd ? dayjs(ymd).toDate() : null)

/** Data exibida nos chips de filtro aplicado. */
const formatChipDate = (date?: Date) => dayjs(date).format('DD/MM/YYYY')

/** Chaves de um período: intervalo usa `between`, só início `gte`, só fim `lte`. */
interface DateRangeKeys {
  between: string
  gte: string
  lte: string
  /** As três chaves juntas, para limpar o período de uma vez. */
  all: string[]
}

const dateRangeKeys = (attribute: string): DateRangeKeys => {
  const between = filterKey(attribute, 'between')
  const gte = filterKey(attribute, 'gte')
  const lte = filterKey(attribute, 'lte')
  return { between, gte, lte, all: [between, gte, lte] }
}

/** Lê [início, fim] do filtro ativo, qualquer que seja o operador gravado. */
const readDateRange = (
  activeFilters: Record<string, any> | undefined,
  keys: DateRangeKeys
): [Date?, Date?] => {
  const between = activeFilters?.[keys.between]
  if (between) {
    const [start, end] = betweenParts(between)
    return [start ? new Date(start) : undefined, end ? new Date(end) : undefined]
  }
  const gte = activeFilters?.[keys.gte]
  const lte = activeFilters?.[keys.lte]
  return [
    gte ? new Date(String(gte)) : undefined,
    lte ? new Date(String(lte)) : undefined
  ]
}

/**
 * Monta o valor do período a gravar: o dia inteiro em ISO, no operador
 * correspondente ao que foi preenchido. Vazio quando não há data alguma.
 */
const dateRangeValues = (
  keys: DateRangeKeys,
  start?: Date | null,
  end?: Date | null
): Record<string, FilterValue> => {
  const startIso = start ? dayjs(start).startOf('day').toISOString() : undefined
  const endIso = end ? dayjs(end).endOf('day').toISOString() : undefined

  if (startIso && endIso) return { [keys.between]: [startIso, endIso] }
  if (startIso) return { [keys.gte]: startIso }
  if (endIso) return { [keys.lte]: endIso }
  return {}
}

/**
 * @param search valor cru de `search` nos filtros ativos — vem da URL já
 * codificado com `encodeURIComponent`
 * @returns o texto legível para preencher o campo de busca; vazio se não houver
 */
const searchInputValue = (search: unknown): string => {
  if (search == null || search === '') return ''
  try {
    return decodeURIComponent(String(search))
  } catch {
    return String(search)
  }
}

const CORE_FILTER_KEYS = ['offset', 'limit', 'search']

/**
 * @param ignored chaves da tela que também não contam como filtro (ex.: a aba ativa)
 * @returns quantos filtros o usuário aplicou, sem paginação, busca e ordenação
 */
const countActiveFilters = (
  filters: Record<string, unknown> | undefined,
  ignored: string[] = []
): number =>
  Object.keys(filters ?? {}).filter(
    (key) =>
      !CORE_FILTER_KEYS.includes(key) &&
      !ignored.includes(key) &&
      !key.startsWith('order')
  ).length

/** Uma chave de filtro dinâmico viaja como `atributo[operador]` */
const CLAUSE_KEY = /^([\w.]+)\[\w+\]$/

/**
 * O atributo de uma cláusula, ou `undefined` quando a chave não é cláusula.
 *
 * `order[asc]`/`order[desc]` tem a mesma forma mas não é filtro: é a ordenação,
 * e o atributo dela está no valor, não na chave.
 */
const clauseAttribute = (key: string): string | undefined =>
  key.startsWith('order[') ? undefined : (key.match(CLAUSE_KEY)?.[1] ?? undefined)

/** O operador de uma cláusula (`estado[eq]` → `eq`), ou `undefined`. */
const clauseOperator = (key: string): string | undefined =>
  key.match(/\[(\w+)\]$/)?.[1]

const clauseDate = (value: unknown): Date | '' => {
  if (!value) return ''
  const date = dayjs(String(value))
  return date.isValid() ? date.toDate() : ''
}

/**
 * O inverso do que o drawer envia: da URL de volta para o formulário.
 *
 * @param filters descritor de `/filters` da tela — dá o atributo, o tipo e o
 * operador principal de cada campo
 * @param activeFilters filtros ativos no formato `atributo[operador]`
 * @returns um valor por campo do drawer, no formato que cada componente espera:
 * `[]` no select múltiplo, `false` no switch, `{ startDate, endDate }` com
 * `Date` no período e `''` no resto
 */
const drawerFormValues = (
  filters: DrawerFilter[] | undefined,
  activeFilters: Record<string, any> = {}
): Record<string, any> => {
  const applied = new Map<string, Record<string, any>>()

  Object.entries(activeFilters).forEach(([key, value]) => {
    const attribute = clauseAttribute(key)
    const operator = clauseOperator(key)

    if (!attribute || !operator) return

    applied.set(attribute, { ...applied.get(attribute), [operator]: value })
  })

  const values: Record<string, any> = {}

  ;(filters ?? []).forEach((filter) => {
    if (filter.operators === 'search') return

    const { attribute, type } = filter
    const clauses = applied.get(attribute)

    if (type === 'date') {
      const [start, end] = betweenParts(clauses?.bet)

      values[attribute] = {
        startDate: clauseDate(clauses?.bet ? start : clauses?.gte),
        endDate: clauseDate(clauses?.bet ? end : clauses?.lte)
      }
      return
    }

    const value = clauses ? Object.values(clauses)[0] : undefined

    if (filter.operators[0] === 'in') {
      values[attribute] = asList(value)
      return
    }

    if (type === 'boolean') {
      values[attribute] = String(value) === 'true'
      return
    }

    values[attribute] = value == null ? '' : String(value)
  })

  return values
}

/** Na URL a lista viaja como `a,b`: array vira chave aninhada e se perde. */
const asList = (value: any): string[] =>
  Array.isArray(value)
    ? value
    : value
      ? String(value)
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
      : []

const asParam = (values: string[]) =>
  values.length ? values.join(',') : undefined

/**
 * O filtro sem cláusula que o índice não conhece.
 *
 * Uma URL salva pode carregar atributo antigo, e o ec025 responde 400 à
 * requisição inteira. A limpeza acontece **antes** da primeira busca: corrigir
 * na sequência já teria mostrado o erro ao operador, que não fez nada de
 * errado. O núcleo (busca, ordem, paginação) passa sempre.
 */
const withoutUnknownClauses = (
  filters: Record<string, any> | undefined,
  filterable: Set<string>
): Record<string, any> => {
  const clean: Record<string, any> = {}

  Object.entries(filters ?? {}).forEach(([key, value]) => {
    const attribute = clauseAttribute(key)

    if (!attribute || filterable.has(attribute)) clean[key] = value
  })

  return clean
}

/**
 * A listagem sem a ordenação que o índice não sabe aplicar.
 *
 * O drawer de ordenação é alimentado pelos atributos do `/filters`, que é outro
 * catálogo: pedir ordem por um atributo que a busca não declara ordenável faz o
 * ec025 recusar a requisição inteira com 400.
 *
 * @param orderable atributos que o descritor de `/…/search/filters` publica em
 * `orders`
 */
const withoutUnknownOrder = (
  filters: Record<string, any> | undefined,
  orderable: Set<string>
): Record<string, any> => {
  const clean: Record<string, any> = {}

  Object.entries(filters ?? {}).forEach(([key, value]) => {
    if (!key.startsWith('order[') || orderable.has(String(value)))
      clean[key] = value
  })

  return clean
}

export {
  asList,
  asParam,
  betweenParts,
  clauseAttribute,
  clauseOperator,
  countActiveFilters,
  dateRangeKeys,
  dateRangeValues,
  drawerFormValues,
  filterKey,
  formatChipDate,
  fromYmd,
  omitKeys,
  optionLabel,
  readDateRange,
  searchInputValue,
  toYmd,
  withoutUnknownClauses,
  withoutUnknownOrder
}
export type { ActiveChip, DateRangeKeys, FilterOption, FilterValue }
