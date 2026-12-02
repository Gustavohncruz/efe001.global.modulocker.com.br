import type { StatTone } from '@/components/common'
import type { MlswRentState } from '../../types'

export const RENT_STATE_LABELS: Record<
  MlswRentState,
  { label: string; tone: StatTone }
> = {
  active: { label: 'Em uso', tone: 'primary' },
  expired: { label: 'Expirada', tone: 'default' },
  finishedByUser: { label: 'Encerrada pelo usuário', tone: 'success' },
  finishedByAdmin: { label: 'Encerrada pelo admin', tone: 'warning' },
  tampered: { label: 'Arrombada', tone: 'error' },
  doorLeftOpened: { label: 'Porta deixada aberta', tone: 'warning' }
}

/** Os 16 passos do contrato, em português de operação. */
export const RENT_STEP_LABELS: Record<string, string> = {
  started: 'Reserva criada',
  user_entry_code: 'Usuário digitou o código',
  user_entry_code_failed: 'Código errado',
  door_opened: 'Porta abriu',
  door_open_failed: 'Falha ao abrir a porta',
  door_already_opened: 'Porta já estava aberta',
  door_closed: 'Porta fechou',
  user_still_using: 'Usuário disse que continua usando',
  door_tampered: 'Porta arrombada',
  door_closed_after_tampered: 'Porta fechada depois do arrombamento',
  box_out_of_service: 'Box marcado fora de serviço',
  released_by_timeout: 'Liberado por inação do usuário',
  finished_by_user: 'Encerrada pelo usuário',
  finished_by_admin: 'Encerrada pelo administrador',
  door_left_open: 'Porta deixada aberta',
  door_closed_after_left_open: 'Porta fechada depois de deixada aberta'
}
