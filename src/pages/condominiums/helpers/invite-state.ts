import type { StatTone } from '@/components/common'

type InviteStateKey = 'waiting' | 'acked' | 'notAcked' | 'expired'

const INVITE_STATE: Record<InviteStateKey, { label: string; tone: StatTone }> =
  {
    waiting: { label: 'Aguardando aceite', tone: 'warning' },
    acked: { label: 'Aceito', tone: 'success' },
    notAcked: { label: 'Recusado', tone: 'error' },
    expired: { label: 'Vencido', tone: 'default' }
  }

/**
 * @param state estado do convite como vem do pré-cadastro (`waiting`) ou do
 * rastro da importação (`Waiting`)
 * @returns rótulo e tom do badge; estado desconhecido sai como veio, neutro
 */
export const inviteStateOf = (
  state: string
): { label: string; tone: StatTone } =>
  INVITE_STATE[
    `${state.charAt(0).toLowerCase()}${state.slice(1)}` as InviteStateKey
  ] ?? { label: state, tone: 'default' }
