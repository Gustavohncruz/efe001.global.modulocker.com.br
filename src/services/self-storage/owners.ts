/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IProfilesResponse } from '@/pages/profiles/types'
import type {
  IGetOwner,
  IOwnerInitialValues,
  IOwnerInviteData,
  IOwnerResponse,
  IPaymentEfipayResponse,
  ISumupSettings,
} from '@/pages/self-storage/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'
import { loginStore } from '@/store'

export const useGetOwner = (
  params?: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/gv/owners/gvowner`,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IOwnerResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetSumupSettings = () => {
  const { data, mutate, ...rest } = useMutate(`/sumup/settings`, 'GET')

  const getSumupSettings = async (ownerId: string) => {
    await mutate({
      url: `/sumup/settings/${ownerId}`
    })
  }

  return {
    data: data as ISumupSettings,
    mutate: getSumupSettings,
    ...rest
  }
}

export const usePutSumupSettings = () => {
  const { mutate, ...rest } = useMutate(`/sumup/settings`, 'PUT')

  const putSumupSettings = async (data: ISumupSettings) => {
    await mutate({
      data
    })
  }

  return {
    mutate: putSumupSettings,
    ...rest
  }
}

export const useGetProfile = () => {
  const accountType = loginStore((state) => state?.currAccount?.type)

  const { mutate, data, ...rest } = useMutate(`/profiles`, 'GET')

  const getProfile = async (profile: string) => {
    await mutate({
      url: `/profiles/${accountType}?type[eq]=${profile}`
    })
  }

  return {
    data: data as {
      data: IProfilesResponse[]
      info: PaginationInfo
    },
    mutate: getProfile,
    ...rest
  }
}

export const usePutOwnerPayment = () => {
  const { mutate, ...rest } = useMutate('/payment/settings', 'PUT')

  const putOwnerPayment = async (data: FormData) => {
    const response = await mutate({
      data
    })

    return response
  }

  return { mutate: putOwnerPayment, ...rest }
}

export const useGetOwnerPayment = () => {
  const { mutate, ...rest } = useMutate('/payment/settings', 'GET')

  const getOwnerPayment = async (ownerId: string) => {
    const response = await mutate({
      url: `/payment/settings/${ownerId}`
    })

    return response
  }

  return {
    mutate: getOwnerPayment,
    ...rest,
    data: rest.data as IPaymentEfipayResponse
  }
}

export interface ICepResponse {
  street: string
  neighborhood: string
  city: string
  uf: string
  zipcode: string
  complement?: string
  erro?: boolean
}

const normalizeCep = (data: ICepResponse) => {
  if (!data || data.erro) throw new Error('CEP inválido')

  return {
    street: data.street,
    neighborhood: data.neighborhood,
    city: data.city,
    uf: data.uf,
    zipcode: data.zipcode
  }
}

export const useZipcode = () => {
  const { mutate, ...rest } = useMutate(
    '/address/cep/',
    'GET',
    normalizeCep as any
  )

  const getAddressByZipcode = async (zipcode: string) =>
    (await mutate({
      url: `/address/cep/${zipcode}`
    })) as ReturnType<typeof normalizeCep>

  return { mutate: getAddressByZipcode, ...rest }
}

export const usePostInviteOwner = () => {
  const { mutate, ...rest } = useMutate(`/invites/gvowner`, 'POST')

  const postInviteOwner = async (data: IOwnerInviteData) => {
    await mutate({
      data
    })
  }

  return {
    mutate: postInviteOwner,
    ...rest
  }
}

export const usePostInviteAdmin = () => {
  const { mutate, ...rest } = useMutate(`/invites/gvmanager`, 'POST')

  const postInviteAdmin = async (data: IOwnerInviteData) => {
    await mutate({
      data
    })
  }

  return {
    mutate: postInviteAdmin,
    ...rest
  }
}

const ownerMapper = (data: IOwnerInitialValues, currentOwner?: IGetOwner) => {
  const address = {
    id: currentOwner?.address.id ?? undefined,
    zipcode: data.zipcode,
    street: data.street,
    number: String(data.number),
    complement: data.complement,
    neighborhood: data.neighborhood,
    city: data.city,
    uf: data.uf
  }

  const manager = {
    id: currentOwner?.id ?? undefined
  }

  const owner = {
    id: currentOwner?.id || '',
    companyName: data.name,
    cnpj: data.cnpj.replace(/[./-]/g, ''),
    fantasyName: data.fantasyName,
    email: data.email || undefined,
    supportPhone: data.supportPhone,
    address,
    manager
  }

  return owner
}

export const usePostOwner = () => {
  const { mutate, ...rest } = useMutate('/gv/owners', 'POST')

  const addOwner = async (data: IOwnerInitialValues) => {
    const response = await mutate({
      data: ownerMapper(data)
    })

    return response
  }

  return { mutate: addOwner, ...rest }
}

export const usePutOwner = () => {
  const { mutate, ...rest } = useMutate('/gv/owners', 'PUT')

  const updateOwner = async (
    currentOwner: IGetOwner,
    newData: IOwnerInitialValues
  ) =>
    await mutate({
      data: ownerMapper(newData, currentOwner)
    })

  return { mutate: updateOwner, ...rest }
}

export const useDeleteOwners = () => {
  const { mutate, ...rest } = useMutate('/gv/owners', 'DELETE')

  const deleteOwners = async (ownerIds: string[]) =>
    await mutate({
      data: { owners: ownerIds }
    })

  return { mutate: deleteOwners, ...rest }
}

export const useActivateOwners = () => {
  const { mutate, ...rest } = useMutate('/gv/owners', 'PATCH')

  const activateOwners = async (ownerIds: string[]) =>
    await mutate({
      data: { owners: ownerIds }
    })

  return { mutate: activateOwners, ...rest }
}

export const useGetOwnerById = (id: string) => {
  const { data, ...rest } = useGet(
    {
      url: `/gv/owners/gvowner/?id[eq]=${id}`
    },
    undefined
  )

  return {
    data: data as {
      data: IGetOwner[]
    },
    ...rest
  }
}
