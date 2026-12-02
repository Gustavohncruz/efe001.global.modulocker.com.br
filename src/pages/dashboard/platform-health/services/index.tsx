import {
  useGetPlatformIndicatorService,
  useGetPlatformIndicatorsService,
  usePostPlatformActionService
} from '@/services/dashboard'

const REFRESH_INTERVAL_MS = 60_000

export const useServicesGetPlatformIndicators = () => {
  const { data, isLoading, isValidating, isFetched, error, mutate } =
    useGetPlatformIndicatorsService({ refreshInterval: REFRESH_INTERVAL_MS })

  return {
    snapshot: data,
    loadingSnapshot: isLoading,
    refreshingSnapshot: isValidating,
    fetchedSnapshot: isFetched,
    errorSnapshot: error,
    refreshSnapshot: mutate
  }
}

export const useServicesGetPlatformIndicator = (
  key: string,
  itemsLimit = 50
) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetPlatformIndicatorService(key, itemsLimit)

  return {
    indicator: data,
    loadingIndicator: isLoading,
    refreshingIndicator: isValidating,
    errorIndicator: error,
    refreshIndicator: mutate
  }
}

export const useServicesRunPlatformAction = () => {
  const { mutate, isLoading, error } = usePostPlatformActionService()

  return { runAction: mutate, runningAction: isLoading, errorAction: error }
}
