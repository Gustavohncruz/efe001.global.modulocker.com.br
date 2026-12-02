import {
  useGetPlatformNotificationsService,
  usePostPlatformNotificationsActionService,
  useRevalidatePlatformNotificationsService
} from '@/services/notifications'
import type { CustomSWRConfiguration } from '@/types/common'

export const useServicesGetPlatformNotifications = (
  params: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, isLoading, isValidating, mutate } =
    useGetPlatformNotificationsService(params, options)

  return {
    notificationsData: data?.data ?? [],
    notificationsInfo: data?.info,
    getNotifications: mutate,
    loadingNotifications: isLoading,
    refreshingNotifications: isValidating
  }
}

export const useServicesRunPlatformNotificationsAction = () => {
  const { mutate, isLoading } = usePostPlatformNotificationsActionService()
  const revalidateNotifications = useRevalidatePlatformNotificationsService()

  return {
    runNotificationsAction: mutate,
    runningNotificationsAction: isLoading,
    revalidateNotifications
  }
}
