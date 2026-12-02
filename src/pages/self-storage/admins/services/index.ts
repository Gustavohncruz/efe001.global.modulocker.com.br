/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useAdminStatus,
  useGetAdminById,
  useGetAdmins,
  usePostAdminInvite,
} from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetAdminsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: adminsData, info: adminsInfo } = {} as any,
    mutate: refetchAdmins,
    isLoading,
    isValidating,
  } = useGetAdmins(params, options)

  return {
    adminsData,
    adminsInfo,
    refetchAdmins,
    loadingAdmins: isLoading,
    refreshingAdmins: isValidating,
  }
}

export const useAdminsActions = () => {
  const { mutate: putAdminStatus, isLoading: loadingStatus } = useAdminStatus()
  return { putAdminStatus, loadingStatus }
}

export const useAdminInviteService = () => {
  const { mutate: postAdminInvite, isLoading: invitingAdmin } =
    usePostAdminInvite()
  return { postAdminInvite, invitingAdmin }
}

export const useAdminByIdService = () => {
  const { mutate: getAdminById, isLoading: loadingAdminById } =
    useGetAdminById()
  return { getAdminById, loadingAdminById }
}
