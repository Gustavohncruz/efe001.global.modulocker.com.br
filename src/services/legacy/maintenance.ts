import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  ILegacyMaintenanceAddressPatch,
  ILegacyMaintenanceCatalogItem,
  ILegacyMaintenanceDeliveryPatch,
  ILegacyMaintenanceListResponse,
  ILegacyMaintenanceModulocker,
  ILegacyMaintenanceModulockerPatch,
  LegacyMaintenanceCatalogName
} from '@/pages/legacy/types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

const BASE = '/condo-admin/registry/modulockers'

/**
 * @param params filtros ativos da listagem; a busca vem em `search[like]`
 * @returns a query que o `GET /condo-admin/registry/modulockers` aceita
 */
export const toMaintenanceListParams = (
  params: Pagination & Record<string, unknown>
) => {
  const search = params['search[like]']
  return {
    offset: params.offset,
    limit: params.limit,
    ...(typeof search === 'string' && search.trim()
      ? { search: search.trim() }
      : {})
  }
}

export const useGetLegacyMaintenanceModulockersService = (
  params: Pagination & Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: BASE, params: toMaintenanceListParams(params) },
    undefined,
    options
  )

  return { data: data as ILegacyMaintenanceListResponse | undefined, ...rest }
}

export const useGetLegacyMaintenanceModulockerService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `${BASE}/${id}` }, undefined, {
    enabled: !!id,
    ...options
  })

  return { data: data as ILegacyMaintenanceModulocker, ...rest }
}

export const useGetLegacyMaintenanceCatalogService = <
  T = ILegacyMaintenanceCatalogItem
>(
  name: LegacyMaintenanceCatalogName,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/condo-admin/registry/catalogs/${name}` },
    undefined,
    { revalidateIfStale: false, ...options }
  )

  return { data: data as T[] | undefined, ...rest }
}

/**
 * @param id UUID do modulocker
 * @returns as gravações por área; o erro não passa pelo toast do interceptor,
 * volta rejeitado para quem chamou
 */
export const useLegacyMaintenanceCommandsService = (id?: string) => {
  const silent = { onError: () => undefined, throwOnError: true }
  const { mutate: patch } = useMutate(BASE, 'PATCH', undefined, silent)
  const { mutate: put } = useMutate(BASE, 'PUT', undefined, silent)
  const { mutate: post } = useMutate(BASE, 'POST', undefined, silent)
  const { mutate: remove } = useMutate(BASE, 'DELETE', undefined, silent)

  const url = (path = '') => `${BASE}/${id}${path}`

  return {
    updateModulocker: (data: ILegacyMaintenanceModulockerPatch) =>
      patch({ url: url(), data }),
    updateOwner: (data: { razaoSocial?: string; cnpj?: string }) =>
      patch({ url: url('/owner'), data }),
    updateAddress: (data: ILegacyMaintenanceAddressPatch) =>
      patch({ url: url('/address'), data }),
    updateDeliverySettings: (data: ILegacyMaintenanceDeliveryPatch) =>
      put({ url: url('/delivery-settings'), data }),
    addComplementType: (typeId: number) =>
      post({ url: url('/complement-types'), data: { typeId } }),
    deleteComplementType: (typeId: number) =>
      remove({ url: url(`/complement-types/${typeId}`) }),
    reorderComplementTypes: (typeIds: number[]) =>
      put({ url: url('/complement-types/order'), data: { typeIds } }),
    updateBoxes: (boxes: { tag: number; parameterId: number }[]) =>
      patch({ url: url('/boxes'), data: { boxes } })
  }
}
