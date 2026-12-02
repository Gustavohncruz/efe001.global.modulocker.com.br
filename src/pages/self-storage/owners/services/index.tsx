/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useActivateOwners,
  useDeleteOwners,
  useGetOwner,
  useGetOwnerById,
  useGetOwnerPayment,
  useGetProfile,
  useGetSumupSettings,
  usePostInviteAdmin,
  usePostInviteOwner,
  usePostOwner,
  usePutOwner,
  usePutOwnerPayment,
  usePutSumupSettings,
  useZipcode as useZipcodeService
} from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetOwnersService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: ownersData, info: ownersInfo } = {} as any,
    mutate: getSelfStorageOwners,
    isLoading,
    isValidating
  } = useGetOwner(params, options)

  return {
    ownersData,
    ownersInfo,
    getSelfStorageOwners,
    loadingSsOwners: isLoading,
    refreshingSsOwners: isValidating
  }
}

export const useOwnersActions = () => {
  const { mutate: deleteOwners, isLoading: loadingDelete } = useDeleteOwners()

  const { mutate: activateOwners, isLoading: loadingActivate } =
    useActivateOwners()

  return {
    deleteOwners,
    loadingDelete,
    activateOwners,
    loadingActivate
  }
}

export const useZipcode = () => {
  const {
    mutate: getCepInfo,
    data: cepInfo,
    error: cepError,
    isLoading: loadingCepInfo
  } = useZipcodeService()

  return { getCepInfo, cepInfo, cepError, loadingCepInfo }
}

export const useGetOwnersByIdService = (id: string) => {
  const { data: { data: ownersList } = {} as any, isLoading } =
    useGetOwnerById(id)

  return {
    ownersData: ownersList?.[0],
    loadingSsOwners: isLoading
  }
}

export const useServiceOwners = () => {
  const {
    data: sumupSettings,
    mutate: getSumupSettings,
    isLoading: loadingSumupSettings
  } = useGetSumupSettings()

  const { mutate: putSumupSettings, isLoading: loadingPutSumupSettings } =
    usePutSumupSettings()

  const {
    data: { data: profileData } = {},
    mutate: getProfile,
    isLoading: loadingProfile
  } = useGetProfile()

  const { mutate: putOwnerPayment, isLoading: loadingOwnerPayment } =
    usePutOwnerPayment()

  const {
    data: ownerPayment,
    mutate: getOwnerPayment,
    isLoading: loadingGetOwnerPayment
  } = useGetOwnerPayment()

  const { mutate: postInviteOwner, isLoading: loadingPostInviteOwner } =
    usePostInviteOwner()

  const { mutate: postInviteAdmin, isLoading: loadingPostInviteAdmin } =
    usePostInviteAdmin()

  const { mutate: postOwner } = usePostOwner()

  const { mutate: putOwner } = usePutOwner()

  const ownersLoading = useMemo(
    () =>
      loadingSumupSettings ||
      loadingPutSumupSettings ||
      loadingProfile ||
      loadingOwnerPayment ||
      loadingGetOwnerPayment ||
      loadingPostInviteOwner ||
      loadingPostInviteAdmin,
    [
      loadingSumupSettings,
      loadingPutSumupSettings,
      loadingProfile,
      loadingOwnerPayment,
      loadingGetOwnerPayment,
      loadingPostInviteOwner,
      loadingPostInviteAdmin
    ]
  )

  return {
    ownersLoading,
    sumupSettings,
    getSumupSettings,
    putSumupSettings,
    profileData,
    getProfile,
    putOwnerPayment,
    ownerPayment,
    getOwnerPayment,
    postInviteOwner,
    postInviteAdmin,
    postOwner,
    putOwner
  }
}
