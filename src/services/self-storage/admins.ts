import toast from 'react-hot-toast'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  AdminInviteData,
  AdminResponse,
  AdminState,
  IAdminProfile,
} from '@/pages/self-storage/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo,
} from '@/types/common'

export const useGetAdminProfiles = () => {
  const { data, ...rest } = useGet(
    {
      url: `/gv/profiles/admin-profiles`,
    },
    undefined,
    { enabled: true }
  )

  return {
    data: data as IAdminProfile[],
    ...rest,
  }
}

export const useGetAdmins = (
  params: Pagination & Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/users/gvmanager`, params },
    undefined,
    options
  )
  return {
    data: data as { data: AdminResponse[]; info: PaginationInfo },
    ...rest,
  }
}

export const useGetAdminById = () => {
  const { mutate, ...rest } = useMutate('/users/gvmanager', 'GET')
  const getAdminById = async (id: string) =>
    (await mutate({ url: `/users/gvmanager?userId[eq]=${id}` })) as {
      data: AdminResponse[]
    }
  return { mutate: getAdminById, ...rest }
}

export const useAdminStatus = () => {
  const { mutate, ...rest } = useMutate('/entitystatus', 'PUT', undefined, {
    onSuccess: (data: { message?: string }) => {
      if (data?.message) toast.success(data.message)
    },
  })
  const putAdminStatus = async (state: AdminState, ids: string[]) =>
    await mutate({
      data: { entities: ids.map((id) => ({ id, state })) },
    })
  return { mutate: putAdminStatus, ...rest }
}

export const usePostAdminInvite = () => {
  const { mutate, ...rest } = useMutate('/invites/gvmanager', 'POST')
  const postAdminInvite = async (data: AdminInviteData) => await mutate({ data })
  return { mutate: postAdminInvite, ...rest }
}
