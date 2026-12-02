/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  ICampaign,
  ICampaignTarget,
  CreateCampaignPayload
} from '@/pages/manufacturing/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

const BASE = '/ota-campaigns'

export const useGetCampaignsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: BASE,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ICampaign[]
      info: PaginationInfo
    },
    ...rest
  }
}

// Detalhe com targets embutidos. Passe { refreshInterval } para progresso vivo.
export const useGetCampaignByIdService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/${id}`
    },
    undefined,
    { enabled: Boolean(id), ...options }
  )

  return {
    data: data as ICampaign,
    ...rest
  }
}

export const usePostCampaignCreateService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postCampaignCreate = async (data: CreateCampaignPayload) =>
    (await mutate({ data })) as ICampaign

  return { mutate: postCampaignCreate, ...rest }
}

// Reenvia um alvo que falhou/travou (POST /ota-campaigns/targets/retrigger/:targetId).
// A ação vem antes do id neste endpoint; invertido, o back devolve 404.
export const usePostTargetRetriggerService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postTargetRetrigger = async (targetId: string) =>
    (await mutate({
      url: `${BASE}/targets/retrigger/${targetId}`
    })) as ICampaignTarget

  return { mutate: postTargetRetrigger, ...rest }
}
