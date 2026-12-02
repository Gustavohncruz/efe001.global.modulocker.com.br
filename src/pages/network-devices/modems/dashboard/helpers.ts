import type { StateChange } from '@/pages/dashboard/park-evo/components/state-faixas'
import type {
  IModemBrokerSession,
  IModemKeepaliveWindow
} from '../../types'

export const CONNECTION_PERIODS = ['24h', '7d', '15d', '30d'] as const

interface Interval {
  start: number
  end: number
}

const ms = (value: string) => new Date(value).getTime()

/**
 * @param intervals períodos em que o estado estava ligado, em qualquer ordem e com sobreposição
 * @param coveredFrom desde quando há registro; antes disso a faixa fica vazia, e não "fora"
 * @returns as transições para o `DeviceTimeline`, recortadas em [from, to]
 *
 * As sessões se sobrepõem na reconexão (a nova abre antes de o broker encerrar a antiga), então
 * as transições saem da união dos períodos, e não de cada sessão.
 */
export const toStateChanges = (
  intervals: Interval[],
  coveredFrom: string | null,
  from: string,
  to: string
): StateChange[] => {
  if (!coveredFrom) return []

  const inicio = Math.max(ms(coveredFrom), ms(from))
  const fim = ms(to)

  const merged = intervals
    .map(({ start, end }) => ({
      start: Math.max(start, inicio),
      end: Math.min(end, fim)
    }))
    .filter(({ start, end }) => end > start)
    .sort((a, b) => a.start - b.start)
    .reduce<Interval[]>((acc, current) => {
      const last = acc.at(-1)
      if (last && current.start <= last.end)
        last.end = Math.max(last.end, current.end)
      else acc.push({ ...current })
      return acc
    }, [])

  const changes: StateChange[] = []
  const push = (at: number, on: boolean) =>
    changes.push({
      occurredAt: new Date(at).toISOString(),
      on,
      previous: changes.length ? !on : null
    })

  if (!merged.length || merged[0].start > inicio) push(inicio, false)

  merged.forEach(({ start, end }) => {
    push(start, true)
    if (end < fim) push(end, false)
  })

  return changes
}

export const brokerIntervals = (
  sessions: IModemBrokerSession[],
  to: string
): Interval[] =>
  sessions.map((session) => ({
    start: ms(session.connectedAt),
    end: session.disconnectedAt ? ms(session.disconnectedAt) : ms(to)
  }))

/** Janela sem `endedAt` ainda recebe keepalive: vai até o fim do período. */
export const keepaliveIntervals = (
  windows: IModemKeepaliveWindow[],
  to: string
): Interval[] =>
  windows.map((window) => ({
    start: ms(window.startedAt),
    end: window.endedAt ? ms(window.endedAt) : ms(to)
  }))

const REASON_LABEL: Record<string, string> = {
  normal: 'Encerrada pelo aparelho',
  keepalive_timeout: 'Parou de responder ao broker',
  takenover: 'Substituída por outra conexão',
  discarded: 'Substituída por outra conexão',
  kicked: 'Derrubada pelo broker',
  sock_closed: 'Conexão caiu',
  sock_closed_by_peer: 'Conexão caiu'
}

/**
 * @returns o motivo da desconexão para a operação; o fim estimado não tem motivo, só a
 *   informação de que o broker não avisou
 */
export const disconnectReasonLabel = (
  session: Pick<IModemBrokerSession, 'disconnectReason' | 'disconnectEstimated'>
): string => {
  if (session.disconnectReason)
    return REASON_LABEL[session.disconnectReason] ?? session.disconnectReason
  return session.disconnectEstimated ? 'Sem aviso do broker' : '-'
}

/** Sessões da mais recente para a mais antiga, com a duração de cada uma. */
export const sessionRows = (sessions: IModemBrokerSession[], to: string) =>
  [...sessions]
    .sort((a, b) => ms(b.connectedAt) - ms(a.connectedAt))
    .map((session) => ({
      ...session,
      durationSeconds:
        ((session.disconnectedAt ? ms(session.disconnectedAt) : ms(to)) -
          ms(session.connectedAt)) /
        1000
    }))

export type ModemSessionRow = ReturnType<typeof sessionRows>[number]
