import { useGetParkEvents } from '@/services/dashboard'
import { usePostResetApp } from '@/services/legacy/control-panel'
import type { EventsParams } from '../../types'

export const useServicesGetEvents = (filters: EventsParams) => {
  const {
    data: parkEvents,
    isLoading,
    mutate: getParkEvents,
    isValidating,
  } = useGetParkEvents(filters)

  return {
    parkEvents,
    getParkEvents,
    loadingParkEvents: isLoading,
    refreshingParkEvents: isValidating,
  }
}

export const useServicesEventActions = () => {
  const { mutate: postResetApp, isLoading: loadingResetApp } = usePostResetApp()

  return {
    postResetApp,
    loadingResetApp,
  }
}
