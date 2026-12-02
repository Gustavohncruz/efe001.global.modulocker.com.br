import type { RetriggerResult } from '@/pages/dashboard/types'
import { useItemAction } from '../sync'

/**
 * @param cancelar mutação que tira os envios da fila do dispositivo e devolve o resultado por item
 * @param refresh revalida a listagem depois de cada tentativa
 * @returns `recusados` com o motivo da recusa por id (some após `REFUSAL_TTL_MS`),
 * `isCancelando` por linha, `cancelando` enquanto algum pedido roda e
 * `executar`, que resolve quando a tentativa termina
 */
export const useCancelar = (
  cancelar: (ids: string[]) => Promise<RetriggerResult[]>,
  refresh: () => unknown
) => {
  const { run, refused, isRunning, busy } = useItemAction(cancelar, refresh, {
    loading: 'Cancelando...',
    refused: 'não cancelado',
    failure: 'Falha ao cancelar.',
    successOne: (result) => `${result.message ?? 'Cancelado'}.`,
    successMany: (accepted, total) =>
      `${accepted.length} de ${total} cancelado(s).`,
    noneAccepted: 'Nenhum cancelado; o motivo está em cada linha.'
  })

  return {
    executar: run,
    recusados: refused,
    isCancelando: isRunning,
    cancelando: busy
  }
}
