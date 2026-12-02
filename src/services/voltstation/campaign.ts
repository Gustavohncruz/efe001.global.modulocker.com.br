/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IVoltsAddressInfo,
  IVoltsCampaignActivate,
  IVoltsCampaignChangeDevices,
  IVoltsCampaignCreate,
  IVoltsCampaignInactivate,
  IVoltsCampaignRefreshMedia,
  IVoltsCampaignResponse,
  IVoltsCepResponse
} from '@/pages/voltstation/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetVoltsCampaignService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/campaign',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsCampaignResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetVoltsCampaignByIdService = (
  campaignId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/campaign',
      params: campaignId ? { 'id[eq]': campaignId } : undefined
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsCampaignResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostVoltsCampaignCreateService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/campaign', 'POST')

  const postCampaignCreate = async (data: IVoltsCampaignCreate) =>
    await mutate({ data })

  return { mutate: postCampaignCreate, ...rest }
}

export const usePutVoltsCampaignUpdateService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/campaign', 'PUT')

  const putCampaignUpdate = async (data: IVoltsCampaignCreate) =>
    await mutate({ data })

  return { mutate: putCampaignUpdate, ...rest }
}

export const usePostVoltsCampaignActivateService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/campaign/lifechange/active',
    'POST'
  )

  const postCampaignActivate = async (data: IVoltsCampaignActivate) =>
    await mutate({ data })

  return { mutate: postCampaignActivate, ...rest }
}

export const usePostVoltsCampaignInactivateService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/campaign/lifechange/inactive',
    'POST'
  )

  const postCampaignInactivate = async (data: IVoltsCampaignInactivate) =>
    await mutate({ data })

  return { mutate: postCampaignInactivate, ...rest }
}

export const usePostVoltsCampaignLockDevicesService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/campaign/lock/devices',
    'POST'
  )

  const postCampaignLockDevices = async (data: IVoltsCampaignChangeDevices) =>
    await mutate({ data })

  return { mutate: postCampaignLockDevices, ...rest }
}

export const usePostVoltsCampaignUnlockDevicesService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/campaign/unlock/devices',
    'POST'
  )

  const postCampaignUnlockDevices = async (data: IVoltsCampaignChangeDevices) =>
    await mutate({ data })

  return { mutate: postCampaignUnlockDevices, ...rest }
}

export const usePostVoltsCampaignMediaRefreshService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/campaign/media/refresh',
    'POST'
  )

  const postCampaignMediaRefresh = async (data: IVoltsCampaignRefreshMedia) =>
    await mutate({ data })

  return { mutate: postCampaignMediaRefresh, ...rest }
}

/** CEP inexistente volta 200 com `erro: true`; virar exceção é o que permite manter o endereço como está. */
const normalizeCep = (data: IVoltsCepResponse): IVoltsAddressInfo => {
  if (!data || data.erro) throw new Error('CEP inválido')

  return {
    street: data.street,
    neighborhood: data.neighborhood,
    city: data.city,
    uf: data.uf,
    zipcode: data.zipcode
  }
}

export const useGetVoltsZipcodeService = () => {
  const { mutate, ...rest } = useMutate(
    '/address/cep/',
    'GET',
    normalizeCep as any
  )

  const getAddressByZipcode = async (zipcode: string) =>
    (await mutate({ url: `/address/cep/${zipcode}` })) as IVoltsAddressInfo

  return { mutate: getAddressByZipcode, ...rest }
}
