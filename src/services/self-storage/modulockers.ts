import toast from 'react-hot-toast'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IGetSet,
  IModulockerManage,
  IModulockerResponse,
  IModulockerTefInfo,
  IModulockerTefUse,
  IPaymentReader,
  IPaymentReaderData,
  ModulockerState
} from '@/pages/self-storage/types'
import { loginStore } from '@/store'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetGVModulockers = (
  params: Pagination & Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/gv/modulocker/set/${accountType}`,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IModulockerResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePutModulockerStatus = () => {
  const { mutate, ...rest } = useMutate('/lifecycle', 'PUT', undefined, {
    onSuccess: (data: { message?: string }) => {
      if (data?.message) toast.success(data.message)
    }
  })
  const putModulockerStatus = async (state: ModulockerState, ids: string[]) =>
    await mutate({
      data: { entities: ids.map((id) => ({ id, state })) }
    })
  return { mutate: putModulockerStatus, ...rest }
}

export const useGetGVModulockerById = (id: string) => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { data, ...rest } = useGet({
    url: `/gv/modulocker/set/${accountType}?id[eq]=${id}`
  })
  return {
    data: data as { data: IModulockerResponse[] },
    ...rest
  }
}

export const useGetGVSets = () => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { data, ...rest } = useGet({ url: `/mltemplate/set/${accountType}` })
  return {
    data: data as { data: IGetSet[]; info: PaginationInfo },
    ...rest
  }
}

export const usePostModulocker = () => {
  const { mutate, ...rest } = useMutate('/gv/modulocker/set', 'POST')
  const postModulocker = async (data: IModulockerManage) =>
    await mutate({ data })
  return { mutate: postModulocker, ...rest }
}

export const usePutModulocker = () => {
  const { mutate, ...rest } = useMutate('/gv/modulocker/set', 'PUT')
  const putModulocker = async (data: IModulockerManage) => await mutate({ data })
  return { mutate: putModulocker, ...rest }
}

export const useGetPaymentReader = () => {
  const { mutate, data, ...rest } = useMutate('/sumup/reader', 'GET')
  const getPaymentReader = async (mlId: string) =>
    await mutate({ url: `/sumup/reader/${mlId}` })
  return { mutate: getPaymentReader, data: data as IPaymentReaderData, ...rest }
}

export const usePostPaymentReader = () => {
  const { mutate, ...rest } = useMutate('/sumup/reader', 'POST')
  const postPaymentReader = async (data: IPaymentReader) =>
    await mutate({ data })
  return { mutate: postPaymentReader, ...rest }
}

export const useDeletePaymentReader = () => {
  const { mutate, ...rest } = useMutate('/sumup/reader', 'DELETE')
  const deletePaymentReader = async (mlId: string) =>
    await mutate({ url: `/sumup/reader/${mlId}` })
  return { mutate: deletePaymentReader, ...rest }
}

export const usePutElginUse = () => {
  const { mutate, ...rest } = useMutate('/modulocker/payment/elgin/use', 'PUT')
  const putElginUse = async (data: IModulockerTefUse) => await mutate({ data })
  return { mutate: putElginUse, ...rest }
}

export const usePutElginInfo = () => {
  const { mutate, ...rest } = useMutate('/modulocker/payment/elgin/info', 'PUT')
  const putElginInfo = async (data: IModulockerTefInfo) => await mutate({ data })
  return { mutate: putElginInfo, ...rest }
}
