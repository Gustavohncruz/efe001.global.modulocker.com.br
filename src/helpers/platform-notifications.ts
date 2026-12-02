import dayjs from 'dayjs'
import type { StatTone } from '@/components/common'
import type {
  PlatformNotificationSeverity,
  PlatformNotificationStatus
} from '@/pages/notifications/types'

export const ADMIN_NOTIFICATIONS_STATUS_KEY = 'status[eq]'

export const notificationSeverityTone: Record<
  PlatformNotificationSeverity,
  StatTone
> = {
  info: 'default',
  success: 'success',
  warning: 'warning',
  error: 'error'
}

export const notificationSeverityLabel: Record<
  PlatformNotificationSeverity,
  string
> = {
  info: 'Informação',
  success: 'Sucesso',
  warning: 'Atenção',
  error: 'Erro'
}

export const notificationStatusTone: Record<
  PlatformNotificationStatus,
  StatTone
> = {
  pending: 'warning',
  read: 'default',
  accepted: 'success',
  deleted: 'error'
}

export const notificationStatusLabel: Record<
  PlatformNotificationStatus,
  string
> = {
  pending: 'Pendente',
  read: 'Lida',
  accepted: 'Aceita',
  deleted: 'Excluída'
}

/**
 * @param date data ISO
 * @param now referência em ms (para teste)
 * @returns tempo relativo curto (`agora`, `há 5 min`, `há 3 h`, `há 2 d`) ou `-`
 */
export const notificationAge = (date?: string | null, now = Date.now()) => {
  if (!date) return '-'

  const seconds = Math.max(0, dayjs(now).diff(dayjs(date), 'second'))
  if (seconds < 60) return 'agora'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `há ${minutes} min`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `há ${hours} h`

  return `há ${Math.floor(hours / 24)} d`
}

/**
 * @param route rota gravada na notificação
 * @returns `true` só para caminho relativo à aplicação (`/x`), nunca `//host` nem URL absoluta
 */
export const isRelativeRoute = (route?: string | null): route is string =>
  !!route && route.startsWith('/') && !route.startsWith('//')

/**
 * Complemento da mensagem das operações que terminam depois da resposta: quem
 * pediu recebe o resultado no sininho.
 */
export const FINISH_NOTICE = 'O aviso de conclusão chega no sininho.'

export const withFinishNotice = (message: string) =>
  `${message} ${FINISH_NOTICE}`
