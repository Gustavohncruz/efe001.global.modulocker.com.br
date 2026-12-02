/* eslint-disable @typescript-eslint/no-explicit-any */

import { useSearchLegacyUsersService } from '@/services/legacy'

export const useServicesGetLegacyResidents = (params: Record<string, any>) => {
  const {
    data,
    mutate: getLegacyResidents,
    isLoading,
    error
  } = useSearchLegacyUsersService(params)

  return {
    residentsData: data?.data,
    residentsInfo: data?.info,
    getLegacyResidents,
    loadingResidents: isLoading && !data,
    refreshingResidents: isLoading,
    residentsError: Boolean(error)
  }
}
