/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetInvites, usePostResendInvite } from '@/services/condominiums'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetInvitesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: invitesData, info: invitesInfo } = {} as any,
    mutate: getInvites,
    isLoading,
    isValidating
  } = useGetInvites(params, options)

  return {
    invitesData,
    invitesInfo,
    getInvites,
    loadingInvites: isLoading,
    refreshingInvites: isValidating
  }
}

export const useInviteActions = () => {
  const { mutate: resendInvite, isLoading: loadingResend } =
    usePostResendInvite()

  return { resendInvite, loadingResend }
}
