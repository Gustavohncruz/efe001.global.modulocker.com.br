import { useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type { InfiniteListPage } from '@/hooks/useInfiniteList'
import type { IProfilePage, IRouteResponse } from '@/pages/profiles/types'
import type { Pagination, PaginationInfo } from '@/types/common'

const toPermissionsPage = <T>(res: unknown): InfiniteListPage<T> =>
  Array.isArray(res) || !res
    ? { data: [] }
    : (res as { data: T[]; info: PaginationInfo })

export const useGetRoutesCatalog = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { mutate, ...rest } = useMutate('/profiles/routes', 'GET')

  /**
   * @param profileId restringe às rotas vinculadas ao perfil
   * @param pagination sem `limit`, o backend devolve no máximo 1000 itens
   */
  const getRoutesCatalog = async (
    profileId?: string,
    pagination?: Pagination
  ) =>
    toPermissionsPage<IRouteResponse>(
      await mutate({
        url: `/profiles/routes/${accountType}`,
        params: {
          'order[asc]': 'path',
          'profileId[eq]': profileId,
          ...pagination
        }
      })
    )

  return { mutate: getRoutesCatalog, ...rest }
}

export const useGetPagesByProfile = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { mutate, ...rest } = useMutate('/profiles/pages', 'GET')

  /**
   * @param profileId restringe às páginas vinculadas ao perfil
   * @param pagination sem `limit`, o backend devolve no máximo 1000 itens
   */
  const getPagesByProfile = async (profileId?: string, pagination?: Pagination) =>
    toPermissionsPage<IProfilePage>(
      await mutate({
        url: `/profiles/pages/${accountType}`,
        params: {
          'order[asc]': 'path',
          'profileId[eq]': profileId,
          ...pagination
        }
      })
    )

  return { mutate: getPagesByProfile, ...rest }
}
