import { useGet } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type { CustomSWRConfiguration } from '@/types/common'
import type { IRouteListResponse } from '@/pages/profiles/types'

export const useGetRoutesService = (
  params?: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { data, ...rest } = useGet(
    { url: `/profiles/routes/${accountType}`, params },
    undefined,
    { ...options, enabled: !!accountType && (options?.enabled ?? true) }
  )

  return { data: data as IRouteListResponse | undefined, ...rest }
}
