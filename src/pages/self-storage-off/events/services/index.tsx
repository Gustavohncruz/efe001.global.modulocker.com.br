/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetGvOffEventsService } from '@/services/self-storage-off'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetGvOffEvents = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: eventsData, info: eventsInfo } = {} as any,
    mutate: getGvOffEvents,
    isLoading,
    isValidating
  } = useGetGvOffEventsService(params, options)

  return {
    eventsData,
    eventsInfo,
    getGvOffEvents,
    loadingEvents: isLoading,
    refreshingEvents: isValidating
  }
}
