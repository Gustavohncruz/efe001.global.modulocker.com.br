/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetLegacyEventsService } from '@/services/legacy'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetLegacyEvents = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data,
    mutate: getLegacyEvents,
    isLoading,
    isValidating
  } = useGetLegacyEventsService(params, { keepPreviousData: true, ...options })

  return {
    eventsData: data?.data,
    eventsInfo: data?.info,
    getLegacyEvents,
    loadingEvents: isLoading,
    refreshingEvents: isValidating
  }
}
