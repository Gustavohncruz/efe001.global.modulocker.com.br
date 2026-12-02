/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetVoltsOwnerByIdService,
  useGetVoltsOwnersService,
  usePostVoltsOwnersInviteFinishService,
  usePostVoltsOwnersInviteService,
  usePutVoltsOwnersService
} from '@/services/voltstation'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetVoltsOwners = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: ownersData, info: ownersInfo } = {} as any,
    mutate: getVoltsOwners,
    isLoading,
    isValidating
  } = useGetVoltsOwnersService(params, options)

  return {
    ownersData,
    ownersInfo,
    getVoltsOwners,
    loadingOwners: isLoading,
    refreshingOwners: isValidating
  }
}

export const useServicesGetVoltsOwnerById = (ownerId?: string) => {
  const {
    data: { data: ownerData } = {} as any,
    mutate: getVoltsOwner,
    isLoading,
    isValidating
  } = useGetVoltsOwnerByIdService(ownerId)

  return {
    ownerData: ownerData?.[0],
    getVoltsOwner,
    loadingOwner: isLoading || isValidating
  }
}

export const useServicesVoltsOwnersActions = () => {
  const {
    data: inviteData,
    mutate: postOwnersInvite,
    isLoading: loadingInvite
  } = usePostVoltsOwnersInviteService()

  const { mutate: postOwnersInviteFinish, isLoading: loadingInviteFinish } =
    usePostVoltsOwnersInviteFinishService()

  const { mutate: putOwnersEdit, isLoading: loadingEdit } =
    usePutVoltsOwnersService()

  return {
    inviteData,
    postOwnersInvite,
    loadingInvite,
    postOwnersInviteFinish,
    loadingInviteFinish,
    putOwnersEdit,
    loadingEdit
  }
}
