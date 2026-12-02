import {
  FINISH_NOTICE,
  withFinishNotice
} from '@/helpers/platform-notifications'
import type { RetriggerResult } from '@/pages/dashboard/types'
import { useItemAction } from './use-item-action'

export { REFUSAL_TTL_MS } from './use-item-action'

const defaultSuccess = (result: RetriggerResult) =>
  withFinishNotice(`${result.message ?? 'Religada'}.`)

/**
 * @param retrigger mutação que religa os ids e devolve o resultado por item
 * @param refresh revalida a listagem depois de cada tentativa
 * @param successMessage texto do toast quando o servidor aceita o religamento
 * @returns `refused` com o motivo da recusa por id (some após `REFUSAL_TTL_MS`),
 * `isRunning` por linha, `run` de uma linha e `runMany` do lote selecionado
 */
export const useRetrigger = (
  retrigger: (ids: string[]) => Promise<RetriggerResult[]>,
  refresh: () => unknown,
  successMessage: (result: RetriggerResult) => string = defaultSuccess
) => {
  const { run, refused, isRunning } = useItemAction(retrigger, refresh, {
    loading: 'Religando...',
    refused: 'não religada',
    failure: 'Falha ao religar.',
    successOne: successMessage,
    successMany: (accepted, total) => {
      const message = `${accepted.length} de ${total} religado(s).`
      return accepted.some((result) =>
        successMessage(result).endsWith(FINISH_NOTICE)
      )
        ? withFinishNotice(message)
        : message
    },
    noneAccepted: 'Nenhum item religado; o motivo está em cada linha.'
  })

  return {
    run: (id: string) => {
      void run([id])
    },
    runMany: run,
    refused,
    isRunning
  }
}
