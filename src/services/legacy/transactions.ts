/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  ILegacyPickupExtendedRecipient,
  ILegacyPickupExtendedWhatsappResponse,
  ILegacyTransactionActionResult,
  ILegacyTransactionDetails,
  ILegacyTransactionTicket,
  ILegacyTransactionsResponse
} from '@/pages/legacy/types'
import type { Pagination, PaginationInfo } from '@/types/common'

const BASE = '/legacy-delivery'

/**
 * @param params filtros ativos, com as chaves no formato `attribute[operator]`
 * @returns o corpo que o `POST /legacy-delivery/search` aceita; sem `expand`,
 * que só existe no índice do ec025 — aqui a busca já devolve a encomenda
 */
export const buildLegacyTransactionsSearchBody = (
  params: (Pagination & { search?: string }) | any
) => {
  const { search, limit, offset, ...rest } = params ?? {}

  const orderKey = Object.keys(rest).find((key) => key.startsWith('order['))
  const attribute = (orderKey && rest[orderKey]) || 'createdAt'
  const rawDirection = orderKey?.match(/order\[(.*)\]/)?.[1]
  const direction = rawDirection === 'asc' ? 'asc' : 'desc'

  const filters = Object.entries(rest)
    .filter(([key]) => key !== orderKey && /^[^[]+\[[^[\]]+\]$/.test(key))
    .map(([key, value]) => {
      const [, filterAttribute, operator] = key.match(/^(.+)\[(.+)\]$/) ?? []

      const normalizedValue =
        value === 'true' ? true : value === 'false' ? false : value

      return {
        attribute: filterAttribute,
        operator,
        value:
          operator === 'in' || operator === 'between'
            ? String(value).split(',')
            : normalizedValue
      }
    })

  return {
    ...(search ? { query: decodeURIComponent(String(search)) } : {}),
    ...(filters.length ? { filters } : {}),
    order: { attribute, direction },
    limit,
    offset
  }
}

/**
 * @param condoId condomínio da rota; sobrepõe o `condoId[eq]` vindo da URL
 */
export const useGetLegacyTransactions = (
  params: (Pagination & { search?: string }) | any,
  condoId?: string
) => {
  const { data, mutate, ...rest } = useMutate(`${BASE}/search`, 'POST')

  const searchParams = condoId ? { ...params, 'condoId[eq]': condoId } : params

  const getLegacyTransactions = async () =>
    (await mutate({ data: buildLegacyTransactionsSearchBody(searchParams) })) as
      | { data: ILegacyTransactionsResponse[]; info: PaginationInfo }
      | undefined

  return {
    data: data as {
      data: ILegacyTransactionsResponse[]
      info: PaginationInfo
    },
    mutate: getLegacyTransactions,
    ...rest
  }
}

export const useGetLegacyTransactionDetails = (transactionId?: string) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/details/${transactionId}` },
    undefined,
    { enabled: !!transactionId }
  )

  return {
    data: data as ILegacyTransactionDetails | undefined,
    ...rest
  }
}

/**
 * @param action operação do console sobre a encomenda; cada uma é uma rota
 * própria e trata **uma** encomenda, porque coleta e adição emitem um QR Code
 * por caixa
 */
const useLegacyTransactionAction = <T>(action: string) => {
  const { mutate, ...rest } = useMutate(`${BASE}/action`, 'POST')

  const execute = async (id: string, notes?: string) =>
    (await mutate({
      url: `${BASE}/action/${id}/${action}`,
      data: notes ? { notes } : {}
    })) as T | undefined

  return { mutate: execute, ...rest }
}

export const usePostLegacyTransactionCancel = () =>
  useLegacyTransactionAction<{ results: ILegacyTransactionActionResult[] }>(
    'cancel'
  )

export const usePostLegacyTransactionRenew = () =>
  useLegacyTransactionAction<{ results: ILegacyTransactionActionResult[] }>(
    'renew'
  )

export const usePostLegacyTransactionCollect = () =>
  useLegacyTransactionAction<ILegacyTransactionTicket>('collect')

export const usePostLegacyTransactionAppend = () =>
  useLegacyTransactionAction<ILegacyTransactionTicket>('append')

export const usePostLegacyTransactionPickupExtended = () =>
  useLegacyTransactionAction<ILegacyTransactionTicket>('pickup-extended')

export const usePostLegacyTransactionPickupExtendedWhatsapp = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/action`, 'POST')

  const execute = async (id: string, recipient: ILegacyPickupExtendedRecipient) =>
    (await mutate({
      url: `${BASE}/action/${id}/pickup-extended/whatsapp`,
      data: recipient
    })) as ILegacyPickupExtendedWhatsappResponse | undefined

  return { mutate: execute, ...rest }
}
