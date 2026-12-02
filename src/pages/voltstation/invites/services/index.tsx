/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetVoltsInvitesService,
  usePostVoltsResendInviteService
} from '@/services/voltstation'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetVoltsInvites = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: invitesData, info: invitesInfo } = {} as any,
    mutate: getVoltsInvites,
    isLoading,
    isValidating
  } = useGetVoltsInvitesService(params, options)

  return {
    invitesData,
    invitesInfo,
    getVoltsInvites,
    loadingInvites: isLoading,
    refreshingInvites: isValidating
  }
}

export const useServicesVoltsInvitesActions = () => {
  const { mutate: resendInvite, isLoading: loadingResendInvite } =
    usePostVoltsResendInviteService()

  return {
    resendInvite,
    loadingResendInvite
  }
}
