/* eslint-disable @typescript-eslint/no-explicit-any */

import { ADMIN_NOTIFICATIONS_STATUS_KEY } from '@/helpers/platform-notifications'
import { handleError, useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IBackofficeUserList,
  IPlatformNotificationDetail,
  IPlatformNotificationSendPayload,
  IPlatformNotificationSendResult
} from '@/pages/environment/types'
import type { IPlatformNotificationList } from '@/pages/notifications/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/platform-notifications/admin'

/**
 * @param filters filtros ativos da tela; `status[eq]` aceita também `all`, que só existe na tela
 * @returns os parâmetros do GET: `all` vai sem situação, e a ausência dela lista as pendentes
 */
export const toAdminNotificationsParams = (
  filters: Record<string, unknown>
): Record<string, unknown> => {
  const { [ADMIN_NOTIFICATIONS_STATUS_KEY]: status = 'pending', ...rest } =
    filters

  return status === 'all'
    ? rest
    : { ...rest, [ADMIN_NOTIFICATIONS_STATUS_KEY]: status }
}

/**
 * @param error erro do POST de envio
 * @returns os problemas de validação que o backend devolve no 400; vazio nos demais erros
 */
export const sendNotificationProblems = (error: any): string[] =>
  error?.response?.status === 400 &&
  Array.isArray(error.response.data?.problems)
    ? error.response.data.problems
    : []

/**
 * @param error erro do POST de envio; o `useMutate` repassa o mesmo erro duas vezes (fetcher e SWR)
 * @returns nada: os problemas do 400 ficam para o banner do modal; o resto vai ao interceptor uma vez só
 */
const onSendError = (error: any) => {
  if (sendNotificationProblems(error).length || error?.toasted) return

  error.toasted = true
  handleError(error, error?.config ?? {})
}

export const useGetAdminPlatformNotificationsService = (
  filters: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: BASE, params: toAdminNotificationsParams(filters) },
    undefined,
    options
  )

  return { data: data as IPlatformNotificationList | undefined, ...rest }
}

export const useGetAdminPlatformNotificationService = (
  notificationId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/${notificationId}` },
    undefined,
    { enabled: !!notificationId, ...options }
  )

  return { data: data as IPlatformNotificationDetail | undefined, ...rest }
}

export const usePostAdminPlatformNotificationSendService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/send`, 'POST', undefined, {
    onError: onSendError
  })

  const send = async (payload: IPlatformNotificationSendPayload) =>
    (await mutate({ data: payload })) as IPlatformNotificationSendResult

  return { mutate: send, ...rest }
}

export const useGetBackofficeUsersService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/users/backoffice', params: { limit: 1000, offset: 0 } },
    undefined,
    options
  )

  return { data: data as IBackofficeUserList | undefined, ...rest }
}
