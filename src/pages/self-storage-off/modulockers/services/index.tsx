/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetGvOffModulockersService,
  usePostGvOffGenPinService,
  usePutGvOffDraftSettingsService
} from '@/services/self-storage-off'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetGvOffModulockers = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: modulockersData, info: modulockersInfo } = {} as any,
    mutate: getGvOffModulockers,
    isLoading,
    isValidating
  } = useGetGvOffModulockersService(params, options)

  return {
    modulockersData,
    modulockersInfo,
    getGvOffModulockers,
    loadingModulockers: isLoading,
    refreshingModulockers: isValidating
  }
}

export const useServicesGvOffModulockerActions = () => {
  const { postGvOffGenPin, isLoading: generatingPin } =
    usePostGvOffGenPinService()
  const { putGvOffDraftSettings, isLoading: savingDraftSettings } =
    usePutGvOffDraftSettingsService()

  return {
    postGvOffGenPin,
    generatingPin,
    putGvOffDraftSettings,
    savingDraftSettings
  }
}
