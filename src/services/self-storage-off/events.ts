/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type { IGvOffEventsResponse } from '@/pages/self-storage-off/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetGvOffEventsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/gvoffline/events/${accountType}`,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IGvOffEventsResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}
