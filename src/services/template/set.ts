import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { ISetsToPost } from '@/pages/template/types'
import { loginStore } from '@/store'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetSets = (
  params?: Pagination,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/mltemplate/set/${accountType}`,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: []
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostSet = () => {
  const { mutate, ...rest } = useMutate('/mltemplate/set', 'POST')
  return { postSet: (data: ISetsToPost) => mutate({ data }), ...rest }
}

export const usePutSet = () => {
  const { mutate, ...rest } = useMutate('/mltemplate/set', 'PUT')
  return { putSet: (data: ISetsToPost) => mutate({ data }), ...rest }
}

export const useRemoveSet = () => {
  const { mutate, ...rest } = useMutate('/mltemplate/set/', 'DELETE')
  return {
    removeSet: (id: string) => mutate({ url: `/mltemplate/set/${id}` }),
    ...rest
  }
}
