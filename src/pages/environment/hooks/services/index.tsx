import { useMemo } from 'react'
import {
  hookInboundUrl,
  useDeleteHookRouteService,
  useGetHookCallsService,
  useGetHookRoutesService,
  useGetHookStatsService,
  usePostHookRouteService,
  usePutHookRouteService
} from '@/services/environment'
import type { IHookCallFilters } from '@/pages/environment/types'
import { routeRows } from '../helpers'

export const useServicesGetHookOverview = () => {
  const routes = useGetHookRoutesService()
  const stats = useGetHookStatsService()

  const hookRouteRows = useMemo(
    () =>
      routeRows(routes.data ?? [], stats.data, (arg) =>
        hookInboundUrl(process.env.BASE_URL, arg)
      ),
    [routes.data, stats.data]
  )

  return {
    hookRouteRows,
    hookStats: stats.data,
    getHookRoutes: routes.mutate,
    getHookStats: stats.mutate,
    loadingHookRoutes: routes.isLoading,
    loadingHookStats: stats.isLoading,
    refreshingHookRoutes: routes.isValidating,
    refreshingHookStats: stats.isValidating
  }
}

export const useServicesGetHookCalls = (filters: IHookCallFilters) => {
  const { data, isLoading, isValidating, mutate } = useGetHookCallsService(
    filters,
    { keepPreviousData: true }
  )

  return {
    hookCalls: data?.items ?? [],
    hookCallsTotal: data?.total ?? 0,
    getHookCalls: mutate,
    loadingHookCalls: isLoading,
    refreshingHookCalls: isValidating
  }
}

export const useServicesSaveHookRoute = () => {
  const { mutate: create, isLoading: creating } = usePostHookRouteService()
  const { mutate: update, isLoading: updating } = usePutHookRouteService()

  return {
    createHookRoute: create,
    updateHookRoute: update,
    savingHookRoute: creating || updating
  }
}

export const useServicesDeleteHookRoute = () => {
  const { mutate, isLoading } = useDeleteHookRouteService()

  return { deleteHookRoute: mutate, deletingHookRoute: isLoading }
}
