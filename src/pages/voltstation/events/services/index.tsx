/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetVoltsEventsService } from '@/services/voltstation'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetVoltsEvents = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: eventsData, info: eventsInfo } = {} as any,
    mutate: getVoltsEvents,
    isLoading,
    isValidating
  } = useGetVoltsEventsService(params, options)

  return {
    eventsData,
    eventsInfo,
    getVoltsEvents,
    loadingEvents: isLoading,
    refreshingEvents: isValidating
  }
}
