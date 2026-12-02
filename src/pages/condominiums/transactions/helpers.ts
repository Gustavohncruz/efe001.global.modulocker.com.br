import { cancelFailureMessage } from '@/pages/condominiums/helpers'
import { ACTION_UNAVAILABLE_MESSAGE } from './constants/messages'
import type {
  IDeliveryActionsResult,
  IDeliveryVideo,
  ITransactionSteps,
  TDeliveryVideoKind
} from '../types'

/**
 * @param response resposta de uma ação de encomenda — o `success` pode vir na
 * raiz ou em cada item de `results`
 * @returns `true` quando a raiz ou qualquer item veio com `success: false`
 */
export const hasFailedAction = (response?: IDeliveryActionsResult) =>
  response?.success === false ||
  (response?.results ?? []).some((result) => result.success === false)

/**
 * @param response resposta do cancelamento que veio com falha
 * @returns o motivo da primeira encomenda recusada (texto amigável do `reason`
 * ou `errorMessage`); sem motivo no item, a mensagem genérica de indisponível
 */
export const cancelActionFailureMessage = (response?: IDeliveryActionsResult) =>
  cancelFailureMessage(
    response?.results?.find((result) => result.success === false)
  ) ?? ACTION_UNAVAILABLE_MESSAGE

export const DOOR_ERROR_STEPS = [
  'DOOR_ERROR_ON_DELIVERY',
  'DOOR_ERROR_ON_PICKUP'
]

export interface IResolvedStatus {
  status: string
  pickupDoorFailure: boolean
}

/**
 * @param transactionState estado de negócio da encomenda
 * @param fsmState estado da máquina; `PICKUP_DOOR_ERROR` é o que o Delphi mostra
 * como aguardando retirada
 * @returns o status a exibir e se houve falha de porta na retirada
 */
export const resolveTransactionStatus = (
  transactionState: string,
  fsmState?: string
): IResolvedStatus => {
  const pickupDoorFailure =
    transactionState === 'EXCEPTION_ON_DOOR_OPEN' &&
    fsmState === 'PICKUP_DOOR_ERROR'

  return {
    status: pickupDoorFailure ? 'WAITING_PICKUP' : transactionState,
    pickupDoorFailure
  }
}

/**
 * @returns o último passo de falha de porta na retirada já ocorrido
 */
export const lastPickupDoorError = (steps?: ITransactionSteps[]) =>
  (steps ?? [])
    .filter((item) => item.step === 'DOOR_ERROR_ON_PICKUP' && item.at)
    .at(-1)

export interface IVideoSession {
  sessionId: string
  kind: TDeliveryVideoKind | null
  startedAt: number
  videos: IDeliveryVideo[]
}

/**
 * @returns as gravações em ordem cronológica, com as câmeras de cada uma juntas
 */
export const groupVideoSessions = (videos: IDeliveryVideo[]) => {
  const groups = new Map<string, IVideoSession>()

  videos.forEach((video) => {
    const session = groups.get(video.sessionId) ?? {
      sessionId: video.sessionId,
      kind: video.kind,
      startedAt: Number(video.firstSampleWallClockMs),
      videos: []
    }
    session.videos.push(video)
    groups.set(video.sessionId, session)
  })

  return [...groups.values()].sort((a, b) => a.startedAt - b.startedAt)
}

/**
 * @param failureAt data ISO do passo de falha de porta na retirada
 * @returns o id da última gravação de retirada iniciada até a falha
 */
export const findFailedPickupSession = (
  sessions: IVideoSession[],
  failureAt?: string
) => {
  if (!failureAt) return undefined
  const limit = new Date(failureAt).getTime()

  return sessions
    .filter((session) => session.kind === 'PICKUP')
    .filter((session) => session.startedAt <= limit)
    .at(-1)?.sessionId
}

export * from '../helpers/transaction-menu-access'
