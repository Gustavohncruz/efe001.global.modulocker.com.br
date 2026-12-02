import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type { Pagination, PaginationInfo } from '@/types/common'
import type { IPagesPayload, IPagesResponse } from '@/pages/profiles/types'

export const useGetPages = (params?: Pagination) => {
  const accountType = loginStore((state) => state?.currAccount?.type)

  const { data, ...rest } = useGet({
    url: `/profiles/pages/${accountType}`,
    params: {
      'order[asc]': 'name',
      ...params,
    },
  })

  return {
    data: data as {
      data: IPagesResponse[]
      info: PaginationInfo
    },
    ...rest,
  }
}

export const useDeletePages = () => {
  const { mutate, ...rest } = useMutate('/profiles/pages', 'DELETE')
  const deletePages = async (data: string[]) =>
    await mutate({
      data: {
        pages: data,
      },
    }).then((res) => {
      return res
    })

  return { mutate: deletePages, ...rest }
}
export const usePostPages = () => {
  const { mutate, ...rest } = useMutate('/profiles/pages', 'POST')
  const postPages = async (data: IPagesPayload) =>
    await mutate({
      data: {
        name: data.name,
        description: data.description,
        path: data.path,
        modal: data.modal,
      },
    })

  return { mutate: postPages, ...rest }
}
export const usePutPages = () => {
  const { mutate, ...rest } = useMutate('/profiles/pages', 'PUT')
  const putPages = async (data: IPagesPayload) =>
    await mutate({
      data: {
        id: data.id,
        name: data.name,
        description: data.description,
        path: data.path,
        modal: data.modal,
      },
    })

  return { mutate: putPages, ...rest }
}
