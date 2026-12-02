import { useGet } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type { ILocationResponse } from '@/pages/self-storage/locations/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo,
} from '@/types/common'

/** Listagem de locações/transações (`/gv/transaction/{accountType}`). */
export const useGetGvLocations = (
  params: Pagination & Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    { url: `/gv/transaction/${accountType}`, params },
    undefined,
    options
  )

  return {
    data: data as { data: ILocationResponse[]; info: PaginationInfo },
    ...rest,
  }
}
