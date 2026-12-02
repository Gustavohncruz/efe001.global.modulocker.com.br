import toast from 'react-hot-toast'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo,
} from '@/types/common'
import type {
  LocalDetail,
  LocalPayload,
  LocalResponse,
  OwnerModulockerItem,
  OwnerOperationItem,
} from '@/pages/self-storage/locals/types'

export const useGetLocations = (
  params: Pagination & Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { data, ...rest } = useGet(
    { url: `/location/${accountType}`, params },
    undefined,
    options
  )
  return {
    data: data as { data: LocalResponse[]; info: PaginationInfo },
    ...rest,
  }
}

export const usePutActivateLocation = () => {
  const { mutate, ...rest } = useMutate('/gventitystatus', 'PUT', undefined, {
    onSuccess: (data: { message?: string }) => {
      if (data?.message) toast.success(data.message)
    },
  })
  const putActivateLocation = async (ids: string[]) =>
    await mutate({
      data: { entities: ids.map((id) => ({ id, state: 'active' })) },
    })
  return { mutate: putActivateLocation, ...rest }
}

export const useDeleteLocations = () => {
  const { mutate, ...rest } = useMutate('/location', 'DELETE', undefined, {
    onSuccess: (data: { message?: string }) => {
      if (data?.message) toast.success(data.message)
    },
  })
  const deleteLocations = async (ids: string[]) =>
    await mutate({ data: { locations: ids } })
  return { mutate: deleteLocations, ...rest }
}

export const useGetLocationById = () => {
  const { mutate, ...rest } = useMutate('/location/detailed/', 'PATCH')
  const getLocationById = async (id: string) =>
    (await mutate({ url: `/location/detailed/${id}` })) as LocalDetail
  return { mutate: getLocationById, ...rest }
}

/** Operações ativas da empresa selecionada (para vincular ao modulocker). */
export const useGetOwnerOperations = () => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { mutate, ...rest } = useMutate('/operation/', 'GET')
  const getOwnerOperations = async (ownerId: string) => {
    const response = (await mutate({
      url: `/operation/${accountType}?state[eq]=active&order[asc]=name&ownerId[eq]=${ownerId}`,
    })) as { data: OwnerOperationItem[] }
    return response?.data ?? []
  }
  return { mutate: getOwnerOperations, ...rest }
}

/** Modulockers ativos da empresa selecionada (disponíveis para vínculo). */
export const useGetOwnerModulockers = () => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { mutate, ...rest } = useMutate('/gv/modulocker/set/', 'GET')
  const getOwnerModulockers = async (ownerId: string) => {
    const response = (await mutate({
      url: `/gv/modulocker/set/${accountType}?order[asc]=description&state[eq]=active&gvOwnerId[eq]=${ownerId}`,
    })) as { data: OwnerModulockerItem[] }
    return response?.data ?? []
  }
  return { mutate: getOwnerModulockers, ...rest }
}

export const usePostLocation = () => {
  const { mutate, ...rest } = useMutate('/location', 'POST')
  const postLocation = async (data: LocalPayload) => await mutate({ data })
  return { mutate: postLocation, ...rest }
}

export const usePutLocation = () => {
  const { mutate, ...rest } = useMutate('/location', 'PUT')
  const putLocation = async (data: LocalPayload) => await mutate({ data })
  return { mutate: putLocation, ...rest }
}
