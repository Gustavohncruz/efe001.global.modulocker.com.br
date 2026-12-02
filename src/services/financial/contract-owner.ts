import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IContractOwnerPayload,
  IContractOwnerResponse
} from '@/pages/financial/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetContractOwner = (
  params?: (Pagination & { search?: string }) | Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: 'contract-owner', params },
    undefined,
    options
  )

  return {
    data: data as { data: IContractOwnerResponse[]; info: PaginationInfo },
    ...rest
  }
}

export const usePostContractOwner = () => {
  const { mutate, ...rest } = useMutate('/contract-owner', 'POST')

  const postContractOwner = async (data: IContractOwnerPayload) =>
    await mutate({ data })

  return { mutate: postContractOwner, ...rest }
}

export const usePutContractOwner = () => {
  const { mutate, ...rest } = useMutate('/contract-owner', 'PUT')

  const putContractOwner = async (data: IContractOwnerPayload) =>
    await mutate({ data })

  return { mutate: putContractOwner, ...rest }
}
