import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { INetworkAsset } from '@/pages/network-devices/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/network-device/asset'

export const ASSET_KIND_FILTER_KEY = 'kind[eq]'

export const ASSET_STATUS_FILTER_KEY = 'status[eq]'

/**
 * @param filters filtros ativos da listagem; só tipo e situação vão para a query, sem paginação
 */
export const useGetAssetsService = (
  filters: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: BASE,
      params: {
        kind: filters[ASSET_KIND_FILTER_KEY] || undefined,
        status: filters[ASSET_STATUS_FILTER_KEY] || undefined
      }
    },
    undefined,
    options
  )

  return { data: data as INetworkAsset[] | undefined, ...rest }
}

export const useCreateAssetService = () => useMutate(BASE, 'POST')

export const useUpdateAssetService = (assetId?: string) =>
  useMutate(`${BASE}/${assetId}`, 'PUT')

export const useRemoveAssetService = (assetId?: string) =>
  useMutate(`${BASE}/${assetId}`, 'DELETE')
