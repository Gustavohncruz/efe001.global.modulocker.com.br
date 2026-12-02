import { useCallback } from 'react'
import { useSWRConfig } from 'swr'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IPlatformNotificationActionResult,
  IPlatformNotificationList,
  PlatformNotificationAction
} from '@/pages/notifications/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/platform-notifications'

export const PLATFORM_NOTIFICATIONS_UNREAD_ENDPOINT =
  'GET$platform-notifications/unread-count'

export const useGetPlatformNotificationsService = (
  params: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: BASE, params }, undefined, options)

  return { data: data as IPlatformNotificationList | undefined, ...rest }
}

export const useGetPlatformNotificationsUnreadCountService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/unread-count` },
    undefined,
    options
  )

  return { data: data as { count: number } | undefined, ...rest }
}

export const usePostPlatformNotificationsActionService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/actions`, 'POST')

  /**
   * @param ids `id` das linhas da caixa de entrada (não o da notificação); no máximo 200
   */
  const runAction = async (action: PlatformNotificationAction, ids: string[]) =>
    (await mutate({
      url: `${BASE}/actions/${action}`,
      data: { ids }
    })) as IPlatformNotificationActionResult

  return { mutate: runAction, ...rest }
}

/**
 * @returns função que revalida, de uma vez, o contador e toda listagem de notificações em cache
 */
export const useRevalidatePlatformNotificationsService = () => {
  const { mutate } = useSWRConfig()

  return useCallback(
    () => mutate((key) => typeof key === 'string' && key.startsWith(BASE)),
    [mutate]
  )
}
