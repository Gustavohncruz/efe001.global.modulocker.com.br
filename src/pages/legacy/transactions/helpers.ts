import {
  IconBan,
  IconClockPlay,
  IconPackageImport,
  IconRefresh,
  IconSquarePlus,
  type Icon
} from '@tabler/icons-react'

/**
 * @param date data ISO vinda do legado
 * @returns data no padrão pt-BR, ou `-` quando o legado não gravou a hora
 */
export const formatDateTime = (date?: string | null): string => {
  if (!date) return '-'

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return '-'

  return parsed.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export type LegacyTransactionAction =
  | 'cancel'
  | 'collect'
  | 'renew'
  | 'append'
  | 'pickupextended'

export const LEGACY_TRANSACTION_ACTIONS: {
  action: LegacyTransactionAction
  label: string
  Icon: Icon
}[] = [
  { action: 'cancel', label: 'Cancelar', Icon: IconBan },
  { action: 'collect', label: 'Coletar', Icon: IconPackageImport },
  {
    action: 'pickupextended',
    label: 'Renovar e retirar',
    Icon: IconClockPlay
  },
  { action: 'renew', label: 'Renovar', Icon: IconRefresh },
  { action: 'append', label: 'Adicionar', Icon: IconSquarePlus }
]

/**
 * @param actions ações que o backend devolve na encomenda, em qualquer caixa
 * @param allowed ações liberadas para a conta logada; ausente libera todas
 * @returns as ações conhecidas pela tela, na ordem do menu
 */
export const availableLegacyActions = (
  actions?: string[] | null,
  allowed?: readonly string[]
) => {
  const normalized = (actions ?? []).map((action) => action.toLowerCase())

  return LEGACY_TRANSACTION_ACTIONS.filter(
    ({ action }) =>
      normalized.includes(action) && (!allowed || allowed.includes(action))
  )
}
