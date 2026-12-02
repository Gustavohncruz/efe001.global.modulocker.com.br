import dayjs from 'dayjs'
import type { IWppTrailAttempt } from '../../../types'
import { errorText } from '../../components'

export type TimelineEvent = {
  key: string
  title: string
  attempt: number
  at: string
  description?: string
  tone: 'success' | 'error'
}

/**
 * @param trail rastro da mensagem, com uma entrada por tentativa
 * @returns marcos de todas as tentativas em ordem cronológica
 */
export const buildTrailTimeline = (trail: IWppTrailAttempt[]) => {
  const list: TimelineEvent[] = []

  for (const attempt of trail ?? []) {
    const n = attempt.attemptNumber

    const push = (
      key: string,
      title: string,
      at?: string | null,
      extra?: { description?: string; tone?: 'success' | 'error' }
    ) => {
      if (!at) return
      list.push({
        key: `${n}-${key}`,
        title,
        attempt: n,
        at,
        description: extra?.description,
        tone: extra?.tone ?? 'success'
      })
    }

    push(
      'created',
      attempt.acceptedByTwilio ? 'Aceita pela Twilio' : 'Rejeitada no envio',
      attempt.createdAt,
      {
        tone: attempt.acceptedByTwilio ? 'success' : 'error',
        description: attempt.twilioSid ?? undefined
      }
    )
    push('firstHook', 'Primeiro callback', attempt.firstHookAt)
    push('delivered', 'Entregue', attempt.deliveredAt)
    push('read', 'Lida', attempt.readAt)

    if (attempt.lastHookAt && attempt.lastHookAt !== attempt.firstHookAt) {
      push('lastHook', 'Último callback', attempt.lastHookAt, {
        description: `${attempt.hookCount} callback(s) recebidos`
      })
    }

    if (attempt.errorCode) {
      push(
        'error',
        errorText(attempt.errorCode, attempt.errorFamily) ?? 'Erro',
        attempt.lastHookAt ?? attempt.firstHookAt ?? attempt.createdAt,
        { tone: 'error', description: attempt.errorDescription ?? undefined }
      )
    }
  }

  return list.sort((a, b) => dayjs(a.at).valueOf() - dayjs(b.at).valueOf())
}
