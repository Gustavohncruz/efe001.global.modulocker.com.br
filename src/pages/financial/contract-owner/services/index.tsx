/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetContractOwner,
  usePostContractOwner,
  usePutContractOwner
} from '@/services/financial'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetContractOwnersService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: contractOwners, info: contractOwnersInfo } = {} as any,
    mutate: getContractOwners,
    isLoading,
    isValidating
  } = useGetContractOwner(params, options)

  return {
    contractOwners,
    contractOwnersInfo,
    getContractOwners,
    loadingContractOwners: isLoading,
    refreshingContractOwners: isValidating
  }
}

export const useContractOwnerMutations = () => {
  const { mutate: postContractOwner, isLoading: loadingPost } =
    usePostContractOwner()

  const { mutate: putContractOwner, isLoading: loadingPut } =
    usePutContractOwner()

  return {
    postContractOwner,
    putContractOwner,
    loadingMutation: loadingPost || loadingPut
  }
}

export const useGetContractOwnerByIdService = (id?: string) => {
  const {
    data: { data: owners } = {} as any,
    isLoading,
    isValidating
  } = useGetContractOwner(id ? { 'id[eq]': id } : undefined, {
    enabled: Boolean(id)
  })

  return {
    contractOwner: owners?.[0],
    loadingContractOwner: isLoading || isValidating
  }
}
