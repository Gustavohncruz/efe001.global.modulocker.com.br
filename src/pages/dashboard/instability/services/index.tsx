import { useGetInstabilityEvents } from '@/services/dashboard'

export const useServicesGetInstability = () => {
  const {
    data: { result: instabilityEvents } = { result: [] },
    mutate: getInstabilityEvents,
    isLoading,
    isValidating,
  } = useGetInstabilityEvents()

  return {
    instabilityEvents,
    getInstabilityEvents,
    loadingInstabilityEvents: isLoading,
    refreshingInstabilityEvents: isValidating,
  }
}
