import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IHookCallFilters,
  IHookCallList,
  IHookRoute,
  IHookRoutePayload,
  IHookStats
} from '@/pages/environment/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/callbacksettings'

/**
 * @param apiBaseUrl `BASE_URL` do ambiente, já com o `/v1`
 * @param arg nome da rota de entrada
 * @returns a URL que o provedor externo chama
 */
export const hookInboundUrl = (apiBaseUrl: string | undefined, arg: string) =>
  `${(apiBaseUrl ?? '').replace(/\/+$/, '')}/callback/${arg}`

/**
 * @param filters filtros da aba Chamadas
 * @returns os parâmetros do GET, sem os campos vazios
 */
export const toHookCallsParams = (filters: IHookCallFilters) =>
  Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== undefined && value !== ''
    )
  )

export const useGetHookRoutesService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet(
    { url: BASE, params: { limit: 1000 } },
    undefined,
    options
  )

  return { data: data as IHookRoute[] | undefined, ...rest }
}

export const useGetHookStatsService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet({ url: `${BASE}/stats` }, undefined, options)

  return { data: data as IHookStats | undefined, ...rest }
}

export const useGetHookCallsService = (
  filters: IHookCallFilters,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/logs`, params: toHookCallsParams(filters) },
    undefined,
    options
  )

  return { data: data as IHookCallList | undefined, ...rest }
}

export const usePostHookRouteService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const create = async (payload: IHookRoutePayload) =>
    (await mutate({ data: payload })) as IHookRoute

  return { mutate: create, ...rest }
}

export const usePutHookRouteService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'PUT')

  const update = async (id: string, payload: IHookRoutePayload) =>
    (await mutate({ data: { id, ...payload } })) as IHookRoute

  return { mutate: update, ...rest }
}

export const useDeleteHookRouteService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'DELETE')

  const remove = async (id: string) => await mutate({ url: `${BASE}/${id}` })

  return { mutate: remove, ...rest }
}
