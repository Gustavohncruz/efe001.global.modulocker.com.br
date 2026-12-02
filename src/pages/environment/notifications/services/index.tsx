import { useMemo } from 'react'
import {
  sendNotificationProblems,
  useGetAdminPlatformNotificationService,
  useGetAdminPlatformNotificationsService,
  useGetBackofficeUsersService,
  usePostAdminPlatformNotificationSendService
} from '@/services/environment'
import type { CustomSWRConfiguration } from '@/types/common'

export const useServicesGetAdminNotifications = (
  filters: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, isLoading, isValidating, mutate } =
    useGetAdminPlatformNotificationsService(filters, options)

  return {
    adminNotificationsData: data?.data ?? [],
    adminNotificationsInfo: data?.info,
    getAdminNotifications: mutate,
    loadingAdminNotifications: isLoading,
    refreshingAdminNotifications: isValidating
  }
}

export const useServicesGetAdminNotification = (notificationId?: string) => {
  const { data, error, isLoading, isValidating } =
    useGetAdminPlatformNotificationService(notificationId)

  return {
    adminNotification: data,
    adminNotificationError: error,
    loadingAdminNotification: isLoading,
    refreshingAdminNotification: isValidating
  }
}

export const useServicesGetPlatformUsers = () => {
  const { data, isLoading } = useGetBackofficeUsersService()

  const usersOptions = useMemo(
    () =>
      (data?.data ?? []).map((user) => ({ value: user.id, label: user.name })),
    [data]
  )

  const userNameById = useMemo(
    () => new Map((data?.data ?? []).map((user) => [user.id, user.name])),
    [data]
  )

  return { usersOptions, userNameById, loadingUsers: isLoading }
}

export const useServicesSendAdminNotification = () => {
  const { mutate, isLoading } = usePostAdminPlatformNotificationSendService()

  return {
    sendAdminNotification: mutate,
    sendingAdminNotification: isLoading,
    sendNotificationProblems
  }
}
