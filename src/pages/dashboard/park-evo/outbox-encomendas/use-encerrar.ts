import type { RetriggerResult } from '@/pages/dashboard/types'
import { useItemAction } from '../sync'

/**
 * @param encerrar mutação que encerra os ids no servidor e devolve o resultado por item
 * @param refresh revalida a listagem depois de cada tentativa
 * @returns `recusados` com o motivo da recusa por id (some após `REFUSAL_TTL_MS`),
 * `isEncerrando` por linha, `encerrando` enquanto algum pedido roda e
 * `executar`, que resolve quando a tentativa termina
 */
export const useEncerrar = (
  encerrar: (ids: string[]) => Promise<RetriggerResult[]>,
  refresh: () => unknown
) => {
  const { run, refused, isRunning, busy } = useItemAction(encerrar, refresh, {
    loading: 'Encerrando...',
    refused: 'não encerrada',
    failure: 'Falha ao encerrar.',
    successOne: (result) => `${result.message ?? 'Encerrada'}.`,
    successMany: (accepted, total) =>
      `${accepted.length} de ${total} encerrada(s).`,
    noneAccepted: 'Nenhuma encerrada; o motivo está em cada linha.'
  })

  return {
    executar: run,
    recusados: refused,
    isEncerrando: isRunning,
    encerrando: busy
  }
}
