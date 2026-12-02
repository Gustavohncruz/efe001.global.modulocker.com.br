/** Etapa do histórico de uma locação/transação. */
export interface ILocationStep {
  id: string
  from: string
  to: string
  step: string
  event?: unknown
  createdAt: string
  transaction: number
}

/** Locação (transação) retornada por `/gv/transaction/{accountType}`. */
export interface ILocationResponse {
  id: string
  amount: number
  boxSize: string
  boxTag: number
  code: string
  collectCode: string
  deliveredAt: string
  emergencyCode: string
  expireAt: string | null
  finishedAt: string | null
  gvOwnerId: string
  localId: string
  locationName: string
  modulockerId: string
  modulockerLocation: string
  modulockerSerialNumber: string
  steps: ILocationStep[]
  transactionState: string
  updateAt: string
  userPhone: string
}

/**
 * Rótulos amigáveis (pt-BR) dos estados de transação.
 * Chaves correspondem aos estados internos retornados pela API.
 */
export const TRANSACTION_STATE_LABELS: Record<string, string> = {
  BeginCreated: 'Iniciando transação',
  JustCreated: 'Transação criada',
  WaitingDoorCloseOnDelivery: 'Aguardando fechamento da porta',
  WaitingNotifyResident: 'Notificando destinatário',
  ErrorOnNotifyResident: 'Erro ao notificar destinatário',
  WaitingPickup: 'A retirar',
  TamperdonWaitingPickup: 'Violado',
  NotifyExpired: 'Notificação expirada',
  ExpiredOnPickup: 'Prazo de retirada expirado',
  ErrorOnDoorOpenOnPickup: 'Erro ao abrir a porta na retirada',
  Picked: 'Retirado',
  DoorLeftOpenOnPickup: 'Porta aberta após a retirada',
  FinishedPickedByAdmin: 'Retirado pelo admin',
  FinishedPickedByResident: 'Retirado pelo destinatário',
  FinishedForced: 'Cancelada',
  SendActionCanceling: 'Enviando cancelamento (1)',
  WaitingActionReplyForCanceling: 'Enviando cancelamento (2)',
  ErrorOnCanceling: 'Erro ao cancelar',
  WaitingAckForCanceling: 'Enviando cancelamento (3)',
  SendActionResolveDoor: 'Enviando resolução da porta (1)',
  WaitingActionReplyForResolveDoor: 'Enviando resolução da porta (2)',
  ErrorOnActionResolveDoor: 'Erro ao resolver a porta',
  WaitingAckForDoorResolve: 'Enviando resolução da porta (3)',
  SendActionResolveTransaction: 'Enviando resolução da transação (1)',
  WaitingActionReplyForResolveTransaction: 'Enviando a resolução da transação (2)',
  ErrorOnActionReplyResolveTransaction: 'Erro ao resolver a transação',
  WaitingAckForResolveTransaction: 'Enviando a resolução da transação (3)',
  SendActionToRenewTransaction: 'Enviando renovação (1)',
  WaitingActionReplyForRenewTransaction: 'Enviando a renovação (2)',
  ErrorOnRenewTransaction: 'Erro ao renovar',
  WaitingAckForRenewTransaction: 'Enviando a renovação (3)',
  WaitingCollect: 'A coletar',
  ErrorOnCreateCollect: 'Erro ao criar coleta',
  SendActionToCollect: 'Enviando coleta (1)',
  WaitingActionReplyForCollection: 'Enviando coleta (2)',
  ErrorOnSendCollect: 'Erro ao criar coleta',
  WaitingAckForCollect: 'Enviando coleta (3)',
  Collected: 'Coletado',
  FinishedCollected: 'Coletado',
  ExpiredCollect: 'Coleta expirada',
  CorreiosCanceledByCarteiro: 'Cancelada pelo Carteiro',
  CorreiosCanceledByCondoManager: 'Cancelada pelo Síndico',
}
