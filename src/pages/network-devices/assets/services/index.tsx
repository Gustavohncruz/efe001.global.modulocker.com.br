import {
  useCreateAssetService,
  useGetAssetsService,
  useRemoveAssetService,
  useUpdateAssetService
} from '@/services/network-devices'

export const useServicesGetAssets = (filters: Record<string, unknown>) => {
  const { data, isLoading, isValidating, mutate } = useGetAssetsService(filters)

  return {
    assets: data ?? [],
    loadingAssets: isLoading,
    refreshingAssets: isValidating,
    getAssets: () => mutate()
  }
}

export const useServicesSaveAsset = (assetId?: string) => {
  const { mutate: create, isLoading: creating } = useCreateAssetService()
  const { mutate: update, isLoading: updating } = useUpdateAssetService(assetId)

  return {
    saveAsset: assetId ? update : create,
    savingAsset: creating || updating
  }
}

export const useServicesRemoveAsset = (assetId?: string) => {
  const { mutate: removeAsset, isLoading: removingAsset } =
    useRemoveAssetService(assetId)

  return { removeAsset, removingAsset }
}
