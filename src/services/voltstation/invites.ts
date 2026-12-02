/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IVoltsInvitesResponse } from '@/pages/voltstation/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetVoltsInvitesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/invites',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsInvitesResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostVoltsResendInviteService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/invites/resend', 'POST')

  const postResendInvite = async (id: string) => await mutate({ data: { id } })

  return { mutate: postResendInvite, ...rest }
}
