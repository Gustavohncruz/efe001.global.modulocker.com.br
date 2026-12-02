/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet } from '@/hooks/useHttpRequest'
import type { ILegacyEventsResponse } from '@/pages/legacy/types/events'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'
import { toSearchBody } from '@/services/mlsw/to-search-body'

/**
 * @param params filtros ativos, com as chaves no formato `attribute[operator]`
 * @returns o corpo que o `POST /legacyevents/search` aceita, ordenado por `at`
 * decrescente quando a tela não escolheu outra ordenação
 */
export const buildLegacyEventsSearchBody = (
  params: (Pagination & { search?: string }) | any
) => ({
  order: { attribute: 'at', direction: 'desc' },
  ...toSearchBody(params)
})

export const useGetLegacyEventsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/legacyevents/search',
      method: 'POST',
      data: buildLegacyEventsSearchBody(params)
    },
    undefined,
    options
  )

  return {
    data: data as
      | { data: ILegacyEventsResponse[]; info: PaginationInfo }
      | undefined,
    ...rest
  }
}
