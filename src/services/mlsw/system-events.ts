/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IMlswSearchDescriptor,
  IMlswSystemEventListResponse
} from '@/pages/mlsw/types'
import { toSearchBody } from './to-search-body'

/**
 * @param params filtros ativos da listagem, no formato `atributo[operador]`
 * @returns `mutate` dispara a busca; não roda sozinha, a tela chama quando os
 * filtros mudam
 */
export const useSearchMlswSystemEventsService = (params: any) => {
  const { data, mutate, ...rest } = useMutate('/mlsw-events/search', 'POST')

  const searchSystemEvents = async () =>
    (await mutate({ data: toSearchBody(params) })) as
      | IMlswSystemEventListResponse
      | undefined

  return {
    data: data as IMlswSystemEventListResponse,
    mutate: searchSystemEvents,
    ...rest
  }
}

export const useGetMlswSystemEventFiltersService = () => {
  const { data, ...rest } = useGet({ url: '/mlsw-events/search/filters' })

  return { data: data as IMlswSearchDescriptor, ...rest }
}
