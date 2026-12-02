import type { VoltsEventType } from '../../types'

const EVENT_LABELS: Record<VoltsEventType, string> = {
  PowerUp: 'Energizado',
  UpdateAppStart: 'Início de atualização',
  UpdateAppDownload: 'Download do app',
  UpdateAppError: 'Falhou na atualização',
  UpdateAppSuccess: 'Atualização finalizada',
  ChargeSessionStarted: 'Sessão de Carga Iniciada',
  ChargeSessionFinished: 'Sessão de Carga Finalizada',
  DoorOpenned: 'Porta Aberta',
  ErrorOnDoorOpen: 'Erro ao Abrir a Porta',
  DoorLeftOpen: 'Porta Deixada Aberta',
  DoorClosedAfterLeftOpen: 'Porta normalizada',
  OperationLocked: 'Operação Bloqueada',
  OperationUnlocked: 'Operação Desbloqueada',
  MediaChanged: 'Mídia Alterada',
  AppReset: 'Reset da aplicação',
  LinuxReset: 'Reset geral',
  OpenMenu: 'Acesso ao menu'
}

const getVoltsEventLabel = (event: VoltsEventType): string =>
  EVENT_LABELS[event] ?? event

export { EVENT_LABELS, getVoltsEventLabel }
