import { useGet } from '@/hooks/useHttpRequest'
import type { IContractResponse } from '@/pages/financial/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetPendingLeases = (
  params?: (Pagination & { search?: string }) | Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: 'contract/pending', params },
    undefined,
    options
  )

  return {
    data: data as { data: IContractResponse[]; info: PaginationInfo },
    ...rest
  }
}

export const useGetPendingLeasesSize = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet(
    { url: 'contract/pending/size' },
    undefined,
    options
  )

  return {
    data: data as { size: number },
    ...rest
  }
}
