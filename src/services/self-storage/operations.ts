import toast from 'react-hot-toast'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type { CustomSWRConfiguration, Pagination, PaginationInfo } from '@/types/common'
import type {
  OperationId,
  OperationSetting,
  OperationSettingResponse,
  PeriodItem,
} from '@/pages/self-storage/operations/types'

export const useGetOperations = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { data, ...rest } = useGet(
    { url: `/operation/${accountType}`, params },
    undefined,
    options
  )
  return {
    data: data as { data: OperationSettingResponse[]; info: PaginationInfo },
    ...rest,
  }
}

export const useGetOperationById = (operationId: string) => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const { data, ...rest } = useGet({
    url: `/operation/${accountType}?id[eq]=${operationId}`,
  })
  return {
    data: data as { data: OperationSettingResponse[] },
    ...rest,
  }
}

export const useGetPeriodUnit = () => {
  const { data, ...rest } = useGet({ url: '/periodunit' }, undefined)
  return { data: data as PeriodItem[], ...rest }
}

export const usePutOperation = () => {
  const { mutate, ...rest } = useMutate('/operation', 'PUT')
  const putOperation = async (data: OperationSetting | any) => await mutate({ data })
  return { mutate: putOperation, ...rest }
}

export const usePostOperation = () => {
  const { mutate, ...rest } = useMutate('/operation', 'POST')
  const postOperation = async (data: any) => await mutate({ data })
  return { mutate: postOperation, ...rest }
}

export const usePutActivateOperation = () => {
  const { mutate, ...rest } = useMutate('/operation', 'PUT', undefined, {
    onSuccess: (data: any) => {
      toast.success(data.message)
    },
  })
  const putActivateOperation = async (operationId: OperationId[]) =>
    await mutate({ data: { operations: operationId } })
  return { mutate: putActivateOperation, ...rest }
}

export const useDeleteOperations = () => {
  const { mutate, ...rest } = useMutate('/operation', 'DELETE', undefined, {
    onSuccess: (data: any) => {
      toast.success(data.message)
    },
  })
  const deleteOperations = async (operationId: OperationId[]) =>
    await mutate({ data: { operations: operationId } })
  return { mutate: deleteOperations, ...rest }
}
