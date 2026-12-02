/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet } from '@/hooks/useHttpRequest'
import type { IModulockerLogListItem } from '@/pages/logs/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetLogsModulockerService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/logs/device',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IModulockerLogListItem[]
      info: PaginationInfo
    },
    ...rest
  }
}
