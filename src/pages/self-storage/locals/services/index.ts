/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetLocations,
  usePutActivateLocation,
  useDeleteLocations,
  useGetLocationById,
  useGetOwnerOperations,
  useGetOwnerModulockers,
  usePostLocation,
  usePutLocation,
  useZipcode,
} from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetLocalsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: localsData, info: localsInfo } = {} as any,
    mutate: refetchLocals,
    isLoading,
    isValidating,
  } = useGetLocations(params, options)

  return {
    localsData,
    localsInfo,
    refetchLocals,
    loadingLocals: isLoading,
    refreshingLocals: isValidating,
  }
}

export const useLocalsActions = () => {
  const { mutate: activateLocal, isLoading: loadingActivate } =
    usePutActivateLocation()
  const { mutate: deleteLocal, isLoading: loadingDelete } = useDeleteLocations()

  return {
    activateLocal,
    loadingActivate,
    deleteLocal,
    loadingDelete,
  }
}

/** Reúne tudo que o formulário de local precisa: CEP, listas por empresa e mutações. */
export const useLocalFormService = () => {
  const { mutate: getCepInfo } = useZipcode()
  const { mutate: getOwnerOperations } = useGetOwnerOperations()
  const { mutate: getOwnerModulockers } = useGetOwnerModulockers()
  const { mutate: postLocation, isLoading: loadingPost } = usePostLocation()
  const { mutate: putLocation, isLoading: loadingPut } = usePutLocation()

  return {
    getCepInfo,
    getOwnerOperations,
    getOwnerModulockers,
    postLocation,
    putLocation,
    savingLocal: loadingPost || loadingPut,
  }
}

export const useLocalByIdService = () => {
  const { mutate: getLocalById, isLoading: loadingLocalById } =
    useGetLocationById()
  return { getLocalById, loadingLocalById }
}
