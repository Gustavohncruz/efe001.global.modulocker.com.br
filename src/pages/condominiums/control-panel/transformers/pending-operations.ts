import { cancelFailureMessage } from '@/pages/condominiums/helpers'
import type { IDeliveryActionsResult } from '@/pages/condominiums/types'
import type {
  IGetDevicesResponse,
  IGetStatusBoxes,
  IPendingOperation,
  IPendingOutcome,
  PendingKind
} from '../types'

/** Código do procedure quando o dispositivo executou o pedido. */
const PROCEDURE_OK_CODE = 'Ok'

export const DEFAULT_FAILURE_MESSAGE = 'Falha ao processar a ação.'

// Estado de negócio do box com encomenda aguardando retirada.
const IN_USE_STATE = 'IN_USE'

interface IProcedureItem {
  tag: number | null
  success?: boolean
  message?: string
}

interface IProcedureResult {
  code?: string
  response?: unknown
  error?: { message?: string } | null
}

/**
 * @returns `true` quando o box já mostra o efeito da ação: cancelar libera o
 * box (sem encomenda), bloquear/desbloquear muda `blocked` e normalizar limpa
 * `tampered`
 */
export const isExpectedState = (
  kind: PendingKind,
  box: IGetStatusBoxes
): boolean => {
  switch (kind) {
    case 'cancel':
      return !box.delivery && box.businessState !== IN_USE_STATE
    case 'block':
      return box.blocked
    case 'unblock':
      return !box.blocked
    case 'normalize':
      return !box.tampered
  }
}

/**
 * @param status leitura do status ao vivo
 * @returns `true` quando a leitura é posterior ao disparo da ação e o box já
 * está no estado esperado — leitura anterior não confirma nada
 */
export const isConfirmedBy = (
  operation: IPendingOperation,
  status?: IGetDevicesResponse
): boolean => {
  if (!status?.fetchedAt) return false
  if (new Date(status.fetchedAt).getTime() <= operation.startedAt) return false

  const box = status.payload?.boxes?.modules
    ?.flatMap((module) => module.boxes ?? [])
    .find((item) => item.tag === operation.tag)

  return !!box && isExpectedState(operation.kind, box)
}

/** Itens recusados da resposta do procedure, por tipo de ação. */
const rejectedItems = (
  kind: PendingKind,
  response: unknown
): IProcedureItem[] => {
  if (kind === 'normalize') {
    return (
      (response as { notNormalized?: IProcedureItem[] } | undefined)
        ?.notNormalized ?? []
    )
  }
  return Array.isArray(response)
    ? (response as IProcedureItem[]).filter((item) => item.success === false)
    : []
}

/**
 * @param result resposta do procedure (`/mqtt/driver-restore` ou
 *   `/mqtt/driver-block-unblock`)
 * @returns o desfecho de cada tag: o código diferente de `Ok` (timeout,
 * recusa) falha todas; com `Ok`, só falham as tags que o dispositivo recusou
 */
export const outcomesFromProcedure = (
  kind: PendingKind,
  tags: number[],
  result: unknown
): IPendingOutcome[] => {
  const procedure = result as IProcedureResult | undefined

  if (procedure?.code !== PROCEDURE_OK_CODE) {
    const message =
      procedure?.error?.message ?? procedure?.code ?? DEFAULT_FAILURE_MESSAGE
    return tags.map((tag) => ({ tag, ok: false, message }))
  }

  const rejected = rejectedItems(kind, procedure.response)

  return tags.map((tag) => {
    const item = rejected.find((entry) => entry.tag === tag)
    return item
      ? { tag, ok: false, message: item.message ?? DEFAULT_FAILURE_MESSAGE }
      : { tag, ok: true }
  })
}

/**
 * @param tagByDelivery tag do box de cada encomenda enviada no cancelamento
 * @returns o desfecho de cada tag: item com `success: false` falha a sua tag,
 * com o motivo do item; `success: false` na raiz sem itens falha todas
 */
export const outcomesFromCancel = (
  tagByDelivery: Map<string, number>,
  result?: IDeliveryActionsResult
): IPendingOutcome[] => {
  const items = result?.results ?? []
  const rootFailed = result?.success === false && !items.length

  return [...tagByDelivery].map(([deliveryId, tag]) => {
    const item = items.find((entry) => entry.id === deliveryId)
    if (rootFailed || item?.success === false) {
      return {
        tag,
        ok: false,
        message: cancelFailureMessage(item) ?? DEFAULT_FAILURE_MESSAGE
      }
    }
    return { tag, ok: true }
  })
}

/** Mensagem de erro de uma chamada que não completou. */
export const failureMessage = (error: unknown): string => {
  const err = error as
    | { response?: { data?: { message?: unknown } }; message?: string }
    | undefined
  const message = err?.response?.data?.message ?? err?.message
  return typeof message === 'string' && message
    ? message
    : DEFAULT_FAILURE_MESSAGE
}
