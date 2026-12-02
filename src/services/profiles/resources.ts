import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { toSearchBody } from '@/services/mlsw/to-search-body'
import type {
  IResourceDetail,
  IResourceListResponse,
  IResourcePayload,
  ISystemRole
} from '@/pages/profiles/types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import { skipConflictToast } from './to-conflict-message'

const BASE = '/resources'

const ALL_LIMIT = 1000

export const useSearchResourcesService = (
  params: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/search`, method: 'POST', data: toSearchBody(params) },
    undefined,
    options
  )

  return { data: data as IResourceListResponse | undefined, ...rest }
}

export const useGetAllResourcesService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/search`,
      method: 'POST',
      data: { limit: ALL_LIMIT, offset: 0 }
    },
    undefined,
    options
  )

  return { data: data as IResourceListResponse | undefined, ...rest }
}

export const useGetResourceService = (
  resourceId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/${resourceId}` },
    undefined,
    {
      ...options,
      enabled: !!resourceId && (options?.enabled ?? true)
    }
  )

  return { data: data as IResourceDetail | undefined, ...rest }
}

export const useFetchResourceService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'GET')

  const fetchResource = async (resourceId: string) =>
    (await mutate({ url: `${BASE}/${resourceId}` })) as IResourceDetail

  return { mutate: fetchResource, ...rest }
}

export const useFetchAllResourcesService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/search`, 'POST')

  /**
   * @param pagination sem ela, traz os primeiros 1000 resources
   */
  const fetchAll = async (pagination?: Pagination) =>
    (await mutate({
      url: `${BASE}/search`,
      data: { limit: ALL_LIMIT, offset: 0, ...pagination }
    })) as IResourceListResponse

  return { mutate: fetchAll, ...rest }
}

export const useGetSystemRolesService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet({ url: '/system-roles' }, undefined, options)

  return { data: data as ISystemRole[] | undefined, ...rest }
}

export const usePostResourceService = () => {
  const { mutate, ...rest } = useMutate(
    BASE,
    'POST',
    undefined,
    skipConflictToast
  )

  const postResource = async (data: IResourcePayload) =>
    (await mutate({ url: BASE, timeout: 60000, data })) as IResourceDetail

  return { mutate: postResource, ...rest }
}

export const usePutResourceService = () => {
  const { mutate, ...rest } = useMutate(
    BASE,
    'PUT',
    undefined,
    skipConflictToast
  )

  const putResource = async (resourceId: string, data: IResourcePayload) =>
    (await mutate({
      url: `${BASE}/${resourceId}`,
      timeout: 60000,
      data
    })) as IResourceDetail

  return { mutate: putResource, ...rest }
}

export const usePatchResourceStateService = () => {
  const { mutate, ...rest } = useMutate(
    BASE,
    'PATCH',
    undefined,
    skipConflictToast
  )

  const patchState = async (resourceId: string, active: boolean) =>
    (await mutate({
      url: `${BASE}/${resourceId}/state`,
      data: { active }
    })) as IResourceDetail

  return { mutate: patchState, ...rest }
}

export const useDeleteResourceService = () => {
  const { mutate, ...rest } = useMutate(
    BASE,
    'DELETE',
    undefined,
    skipConflictToast
  )

  const deleteResource = async (resourceId: string) =>
    await mutate({ url: `${BASE}/${resourceId}` })

  return { mutate: deleteResource, ...rest }
}
