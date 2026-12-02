/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet } from '@/hooks/useHttpRequest'
import type { IVoltsEventsResponse } from '@/pages/voltstation/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetVoltsEventsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/events',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsEventsResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}
