/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IVoltsOwnerEdit,
  IVoltsOwnerInvite,
  IVoltsOwnerInviteConfirm,
  IVoltsOwnerInviteResponse,
  IVoltsOwnersResponse
} from '@/pages/voltstation/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetVoltsOwnersService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/owner',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsOwnersResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetVoltsOwnerByIdService = (
  ownerId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/owner',
      params: ownerId ? { 'id[eq]': ownerId } : undefined
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsOwnersResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostVoltsOwnersInviteService = () => {
  const { data, mutate, ...rest } = useMutate('/voltstation/invites', 'POST')

  const postOwnersInvite = async (data: IVoltsOwnerInvite) =>
    await mutate({ data })

  return {
    data: data as IVoltsOwnerInviteResponse,
    mutate: postOwnersInvite,
    ...rest
  }
}

export const usePostVoltsOwnersInviteFinishService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/invites/finish', 'POST')

  const postOwnersInviteFinish = async (data: IVoltsOwnerInviteConfirm) =>
    await mutate({ data })

  return { mutate: postOwnersInviteFinish, ...rest }
}

export const usePutVoltsOwnersService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/owner', 'PUT')

  const putOwnersEdit = async (data: IVoltsOwnerEdit) => await mutate({ data })

  return { mutate: putOwnersEdit, ...rest }
}
