/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  useGetLegacyModulocker,
  usePostAddLegacyModulocker,
  usePostConnModulocker,
} from '@/services/index'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesLegacyModulocker = () => {
  const { mutate: postAddModulocker, isLoading: loadingPostAddModulocker } =
    usePostAddLegacyModulocker()

  const { mutate: postConnModulocker, isLoading: loadingPostConnModulocker } =
    usePostConnModulocker()

  return {
    postAddModulocker,
    loadingPostAddModulocker,
    postConnModulocker,
    loadingPostConnModulocker,
  }
}

export const useServicesGetLegacyModulocker = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration,
) => {
  const {
    data: { data: modulockerData, info: modulockerInfo } = {} as any,
    mutate: getLegacyModulocker,
    isLoading,
    isValidating,
  } = useGetLegacyModulocker(params, options)

  return {
    modulockerData,
    modulockerInfo,
    getLegacyModulocker,
    loadingModulocker: isLoading,
    refreshingModulocker: isValidating,
  }
}
