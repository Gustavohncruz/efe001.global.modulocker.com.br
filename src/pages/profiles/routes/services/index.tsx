import { useGetRoutesService } from '@/services/profiles'

export const useServicesGetRoutes = (params: Record<string, unknown>) => {
  const { data, mutate, isLoading, isValidating } = useGetRoutesService(params)

  return {
    routesData: data?.data ?? [],
    routesInfo: data?.info,
    getRoutes: mutate,
    loadingRoutes: isLoading,
    refreshingRoutes: isValidating
  }
}
