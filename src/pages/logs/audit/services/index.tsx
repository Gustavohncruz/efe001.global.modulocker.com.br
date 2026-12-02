/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetLogsAuditDetailService,
  useGetLogsAuditService
} from '@/services/logs'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetLogsAudit = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: auditData, info: auditInfo } = {} as any,
    mutate: getLogsAudit,
    isLoading,
    isValidating
  } = useGetLogsAuditService(params, options)

  return {
    auditData,
    auditInfo,
    getLogsAudit,
    isLoading,
    isValidating
  }
}

export const useServicesGetLogsAuditDetail = (id?: string | null) => {
  const { data, isLoading, isValidating } = useGetLogsAuditDetailService(id)

  return {
    detail: data,
    loadingDetail: isLoading || isValidating
  }
}
