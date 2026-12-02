/* eslint-disable @typescript-eslint/no-explicit-any */

import useSWR from 'swr'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IAgentProfile,
  IAgentHandler,
  IAgentPhonePost,
  IChangeAdmin,
  ICondoAgentAdmin,
  ICondoManagerConfirmInvite,
  INewAgentResponse,
  IPostAgent,
  IUpdateAgent,
} from '@/pages/condominiums/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo,
} from '@/types/common'

export const useGetAgents = (
  params?: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration,
  condoId?: string
) => {
  const { data, ...rest } = useGet(
    {
      url: condoId ? `/condo-manager?condo[eq]=${condoId}` : '/condo-manager',
      params,
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: INewAgentResponse[]
      info: PaginationInfo
    },
    ...rest,
  }
}

export const usePostAgentHandler = () => {
  const { mutate, ...rest } = useMutate('/condo-manager/condo/', 'POST')

  const postAgentHandler = async (handler: IAgentHandler) => {
    const { condo, manager, action, endpoint } = handler

    const url =
      endpoint === 'block'
        ? `/condo-manager/condo/${action}`
        : `/condo-manager/condo/${endpoint}/${action}`

    return await mutate({ url, data: { condo, manager } })
  }

  return { mutate: postAgentHandler, ...rest }
}

export const usePostAgentActivate = () => {
  const { mutate, ...rest } = useMutate('/condo-manager/restore', 'POST')

  const postAgentActivate = async (id: string) =>
    await mutate({ url: `/condo-manager/restore/${id}` })

  return { mutate: postAgentActivate, ...rest }
}

export const useDeleteAgents = () => {
  const { mutate, ...rest } = useMutate('/condo-manager', 'DELETE')

  const deleteAgents = async (id: string) =>
    await mutate({ url: `/condo-manager/${id}` })

  return { mutate: deleteAgents, ...rest }
}

export const useGetAgentById = (id?: string) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-manager',
      params: { 'id[eq]': id },
    },
    undefined,
    { enabled: !!id }
  )

  return {
    data: data as { data: INewAgentResponse[] },
    ...rest,
  }
}

export const useGetAgentProfiles = () => {
  const { data, ...rest } = useGet({ url: '/agent-profile' }, undefined)

  return {
    data: data as { data: IAgentProfile[] },
    ...rest,
  }
}

export const usePostAgent = () => {
  const { mutate, ...rest } = useMutate('/condo-manager-invite/start', 'POST')

  const postAgent = async (data: IPostAgent) => await mutate({ data })

  return { mutate: postAgent, ...rest }
}

export const usePostAgentAdmin = () => {
  const { mutate, ...rest } = useMutate(
    '/condo-manager-invite/start-admin',
    'POST'
  )

  const postAgentAdmin = async (data: IPostAgent) => await mutate({ data })

  return { mutate: postAgentAdmin, ...rest }
}

export const usePutAgent = () => {
  const { mutate, ...rest } = useMutate('/condo-manager', 'PUT')

  const putAgent = async (data: IUpdateAgent) => await mutate({ data })

  return { mutate: putAgent, ...rest }
}

export const usePostCondoPhone = () => {
  const { mutate, ...rest } = useMutate('/condo-manager/condo-phone', 'POST')

  const postCondoPhone = async (data: IAgentPhonePost) => await mutate({ data })

  return { mutate: postCondoPhone, ...rest }
}

export const usePostChangeAdmin = () => {
  const { mutate, ...rest } = useMutate('/condo-manager/change-admin', 'POST')

  const postChangeAdmin = async (data: IChangeAdmin) => await mutate({ data })

  return { mutate: postChangeAdmin, ...rest }
}

const RESIDENT_TERMS_PATH = '/resident-terms.html'

const fetchStaticHtml = async (url: string) => {
  const response = await fetch(url)

  if (!response.ok) throw new Error(`Falha ao carregar ${url}`)

  return response.text()
}

export const useGetTermsOfUse = () =>
  useSWR(RESIDENT_TERMS_PATH, fetchStaticHtml, {
    revalidateOnFocus: false,
    revalidateIfStale: false
  })

/** Finaliza o convite de administrador (aceite público). */
export const usePostCondoManagerFinish = () => {
  const { mutate, ...rest } = useMutate(
    '/condo-manager-invite/finish',
    'POST'
  )

  const postCondoManagerFinish = async (data: ICondoManagerConfirmInvite) =>
    await mutate({ data })

  return { mutate: postCondoManagerFinish, ...rest }
}

export const useGetAdminByCondo = (
  condoId: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/condo-management/admin/${condoId}`,
    },
    undefined,
    options
  )

  return {
    data: data as ICondoAgentAdmin,
    ...rest,
  }
}
