/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet } from '@/hooks/useHttpRequest'
import type { IHttpLogListItem } from '@/pages/logs/types'
import { loginStore } from '@/store'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetLogsHttpService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state?.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/logs/http/${accountType}`,
      params,
      timeout: 50000
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IHttpLogListItem[]
      info: PaginationInfo
    },
    ...rest
  }
}
