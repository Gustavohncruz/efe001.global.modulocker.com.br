/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IInviteResponse } from '@/pages/condominiums/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetInvites = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/condo-manager-invite', params },
    undefined,
    options
  )

  return {
    data: data as {
      data: IInviteResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostResendInvite = () => {
  const { mutate, ...rest } = useMutate(
    '/condo-manager-invite/message/resend',
    'POST'
  )

  const postResendInvite = async (id: string) => await mutate({ data: { id } })

  return { mutate: postResendInvite, ...rest }
}
