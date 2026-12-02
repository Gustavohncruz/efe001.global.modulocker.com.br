import type {
  IDeliveryActionResultItem,
  TDeliveryCancelReason
} from '@/pages/condominiums/types'

/** Texto para o operador por motivo de recusa do cancelamento no equipamento. */
const CANCEL_REASON_MESSAGES: Partial<Record<TDeliveryCancelReason, string>> = {
  NOT_FOUND: 'A encomenda não existe no equipamento',
  ALREADY_FINISHED: 'A encomenda já foi encerrada no equipamento',
  DEVICE_BUSY: 'O equipamento está em uso; tente de novo em instantes'
}

/**
 * @param item resultado de uma encomenda no `POST /delivery/action/cancel`
 * @returns o texto amigável do `reason` quando há um, senão a `errorMessage`
 * do item; `undefined` quando o item não traz nenhum dos dois
 */
export const cancelFailureMessage = (
  item?: IDeliveryActionResultItem
): string | undefined =>
  (item?.reason && CANCEL_REASON_MESSAGES[item.reason]) ||
  item?.errorMessage ||
  undefined
