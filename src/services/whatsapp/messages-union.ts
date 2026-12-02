/* eslint-disable @typescript-eslint/no-explicit-any */

import axiosInstance from '@/helpers/axios'
import { getAuthorizationHeader } from '@/hooks/useHttpRequest'
import { sessionSignal } from '@/store'
import type { IWppMessage } from '@/pages/whatsapp/types'
import type { PaginationInfo } from '@/types/common'

/**
 * Resolve no cliente os filtros com o operador `in` da listagem de mensagens.
 *
 * O ews003 serve o read-model wpp-insights pelo ec018, cujo operador `in` não
 * chega a virar SQL: o extrator monta `{ effectiveStatus: { IN: '(a,b)' } }` e
 * entrega esse objeto cru ao query builder, que procura uma coluna chamada
 * `effectiveStatus.IN`, não acha e derruba a request. Por isso as pills com um
 * único valor (`eq`) respondem e as de recorte múltiplo — "Falha no envio",
 * "Entregues" e "Não recebidas" — não.
 *
 * Enquanto o componente compartilhado não é corrigido, cada valor vira uma
 * request com `eq` e a união é montada aqui. Isso devolve exatamente o que o
 * `in` devolveria porque os recortes desta tela são conjuntos DISJUNTOS: uma
 * mensagem tem um `effectiveStatus` e um `internalStatus`, então nenhuma linha
 * aparece em duas variantes e os totais podem ser somados sem dedupe.
 */

/** Sufixo da chave de filtro que precisa ser expandida. */
const IN_SUFFIX = '[in]'

/** Coluna usada para ordenar a união quando a tela não pediu outra ordem. */
const DEFAULT_ORDER_ATTRIBUTE = 'messageCreatedAt'
const DEFAULT_ORDER_KEY = 'order[desc]'

interface WppMessagesPage {
  data: IWppMessage[]
  info: PaginationInfo
}

type Params = Record<string, any>

const omit = (obj: Params, key: string): Params => {
  const result = { ...obj }
  delete result[key]
  return result
}

/** Chave de ordenação vigente (`order[asc]` / `order[desc]`), se houver. */
const orderKey = (params: Params) =>
  Object.keys(params).find((key) => key.startsWith('order['))

/**
 * A união é fatiada no cliente, então todas as variantes precisam vir na MESMA
 * ordem em que ela será remontada aqui. Sem uma ordenação explícita o backend
 * cai no default dele (`createdAt` crescente), que não é o que a tela mostra —
 * daí o `order` entrar já na ida quando a URL não trouxe nenhum.
 */
const withOrder = (params: Params): Params =>
  orderKey(params)
    ? params
    : { ...params, [DEFAULT_ORDER_KEY]: DEFAULT_ORDER_ATTRIBUTE }

/** Comparador que reproduz a ordenação pedida ao backend. */
const comparator = (params: Params) => {
  const key = orderKey(params) ?? DEFAULT_ORDER_KEY
  const attribute = String(params[key] ?? DEFAULT_ORDER_ATTRIBUTE)
  const sinal = key.includes('[asc]') ? 1 : -1

  return (a: any, b: any) => {
    const left = a?.[attribute] ?? ''
    const right = b?.[attribute] ?? ''

    if (left === right) return 0
    return left > right ? sinal : -sinal
  }
}

/**
 * Quebra cada `atributo[in]=a,b` em uma variante por valor, com `eq`. Duas
 * chaves `in` no mesmo filtro geram o produto entre elas — que continua sendo
 * o mesmo "E" entre os dois recortes, distribuído em requests.
 */
export const expandInFilters = (params: Params): Params[] => {
  const inKeys = Object.keys(params).filter(
    (key) => key.endsWith(IN_SUFFIX) && String(params[key]).includes(',')
  )

  return inKeys.reduce<Params[]>(
    (variants, key) => {
      const attribute = key.slice(0, -IN_SUFFIX.length)
      const values = String(params[key])
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)

      return variants.flatMap((variant) =>
        values.map((value) => ({
          ...omit(variant, key),
          [`${attribute}[eq]`]: value
        }))
      )
    },
    [params]
  )
}

const fetchPage = async (url: string, params: Params) => {
  const { data } = await axiosInstance.request<WppMessagesPage>({
    method: 'GET',
    url,
    params,
    signal: sessionSignal(),
    headers: getAuthorizationHeader()
  })

  return data
}

/**
 * Busca a página pedida, expandindo os filtros `in` quando houver.
 *
 * Para montar a página N da união é preciso ter, de cada variante, tudo o que
 * poderia cair até ali — por isso cada request pede `offset + limit` linhas a
 * partir do início. A fatia final sai da lista já reordenada, e o total é a
 * soma dos totais (conjuntos disjuntos).
 */
export const fetchWppMessagesPage = async (
  url: string,
  params: Params
): Promise<WppMessagesPage> => {
  const ordered = withOrder({ ...params })
  const variants = expandInFilters(ordered)

  if (variants.length <= 1) {
    return fetchPage(url, ordered)
  }

  const offset = Number(ordered.offset ?? 0)
  const limit = Number(ordered.limit ?? 20)
  const janela = offset + limit

  const pages = await Promise.all(
    variants.map((variant) =>
      fetchPage(url, { ...variant, offset: 0, limit: janela })
    )
  )

  const linhas = pages
    .flatMap((page) => page?.data ?? [])
    .sort(comparator(ordered))

  const data = linhas.slice(offset, janela)

  return {
    data,
    info: {
      total: pages.reduce((acc, page) => acc + (page?.info?.total ?? 0), 0),
      size: data.length,
      offset,
      limit
    }
  }
}
