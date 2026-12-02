import dayjs from 'dayjs'
import { TRANSACTION_STATE_LABELS } from '../types'

/** Formata uma data/hora ISO em `DD/MM/YYYY HH:mm:ss`, ou `-` quando ausente. */
export const formatDateTime = (date?: string | null): string =>
  date ? dayjs(date).format('DD/MM/YYYY HH:mm:ss') : '-'

/** Exibe um valor ou `-` quando vazio. */
export const showValue = (value?: string | number | null): string | number => {
  if (value === null || value === undefined || value === '') return '-'
  return value
}

/** Rótulo amigável (pt-BR) do estado da transação; mantém o valor bruto se desconhecido. */
export const formatTransactionState = (state?: string): string => {
  if (!state) return '-'
  return TRANSACTION_STATE_LABELS[state] ?? state
}

/** Locação coletada (vs. finalizada). */
export const isCollected = (state?: string): boolean => state === 'Collected'

/** Locação com pagamento (possui validade/expiração). */
export const hasPayment = (expireAt?: string | null): boolean => !!expireAt
