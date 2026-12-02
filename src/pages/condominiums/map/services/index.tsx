import { useMemo } from 'react'
import { useGetCondoLocationsService } from '@/services/condominiums'

export const useServicesCondoLocations = () => {
  const {
    data,
    mutate: getCondoLocations,
    isLoading,
    isValidating
  } = useGetCondoLocationsService({ revalidateOnFocus: false })

  const condoLocations = useMemo(() => data ?? [], [data])

  return {
    condoLocations,
    getCondoLocations,
    loadingCondoLocations: isLoading,
    refreshingCondoLocations: isValidating
  }
}
