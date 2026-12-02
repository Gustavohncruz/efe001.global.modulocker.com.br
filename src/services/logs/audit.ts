/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet } from '@/hooks/useHttpRequest'
import type {
  IAuditLogDetail,
  IAuditLogListItem
} from '@/pages/logs/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetLogsAuditService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/logs/audit',
      params,
      timeout: 50000
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IAuditLogListItem[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetLogsAuditDetailService = (
  id?: string | null,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: id ? `/logs/audit/${id}` : ''
    },
    undefined,
    { enabled: Boolean(id), ...options }
  )

  return {
    data: data as IAuditLogDetail,
    ...rest
  }
}
