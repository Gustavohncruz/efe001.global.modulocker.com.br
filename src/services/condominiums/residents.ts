/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { toSearchBody } from '@/services/mlsw/to-search-body'
import type {
  ICondoResidentActions,
  ICondoResidentBulkItem,
  ICondoResidentsBulkPost,
  ICondoResidentsBulkPut,
  ICondoResidentResponse,
  ICondoResidentSearchResult,
  ICondoUnits,
  IResidentGroup,
  IResidentHistoryPage,
  IResidentApprovalItem,
  IResidentPendingAccount,
  IResidentPendingDecidePayload,
  IResidentPhoneChangePayload,
  IResidentPhoneChangeResult,
  IResidentReindexResult,
  IResidentSyncResult
} from '@/pages/condominiums/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetResidents = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration,
  condoId?: string
) => {
  const { data, ...rest } = useGet(
    {
      url: condoId ? `/residents?condo[eq]=${condoId}` : '/residents',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ICondoResidentResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

/**
 * Busca full-text + filtro dos destinatários (ec025): cruza numa palavra-chave
 * só o nome, o telefone da conta, o condomínio e a unidade.
 *
 * `expand` traz os destinatários no mesmo formato de linha do `GET /residents`
 * em vez dos hits crus do índice.
 *
 * @param params filtros ativos da listagem, no formato `atributo[operador]`
 * @returns `mutate` dispara a busca; não roda sozinha, a tela chama quando os
 * filtros mudam
 */
export const useSearchResidentsService = (
  params: (Pagination & { search?: string }) | any
) => {
  const { data, mutate, ...rest } = useMutate('/residents/search', 'POST')

  const searchResidents = async () =>
    (await mutate({ data: { ...toSearchBody(params), expand: true } })) as
      | ICondoResidentSearchResult
      | undefined

  return {
    data: data as ICondoResidentSearchResult,
    mutate: searchResidents,
    ...rest
  }
}

/**
 * Reindexa os destinatários na busca. Enfileira o parque inteiro no backend e
 * poda antes as linhas órfãs do índice; a listagem só reflete o resultado
 * depois de a fila drenar.
 */
export const usePostResidentSearchReindexService = () => {
  const { mutate, ...rest } = useMutate('/residents/search/reindex', 'POST')

  const postResidentSearchReindex = async () =>
    (await mutate({ data: {} })) as IResidentReindexResult | undefined

  return { mutate: postResidentSearchReindex, ...rest }
}

export const useGetCondoUnits = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `/units/${condoId}` }, undefined, {
    enabled: Boolean(condoId),
    ...options
  })

  return {
    data: data as ICondoUnits,
    ...rest
  }
}

export const toResidentBulkItem = (
  resident: ICondoResidentResponse
): ICondoResidentBulkItem => ({
  id: resident.id,
  name: resident.name,
  units: (resident.units ?? []).map(({ kindId, value }) => ({ kindId, value })),
  isHandicap: Boolean(resident.isHandicap),
  receiveOnlyOnHandiBoxes: Boolean(resident.receiveOnlyOnHandiBoxes),
  isIfoodUser: Boolean(resident.isIfoodUser)
})

export const usePostResidentsBulk = () => {
  const { mutate, ...rest } = useMutate('/residents/bulk', 'POST')

  const postResidentsBulk = async (data: ICondoResidentsBulkPost) =>
    await mutate({ data })

  return { mutate: postResidentsBulk, ...rest }
}

/** Edição/exclusão dos destinatários de um telefone: full-replace da lista. */
export const usePutResidentsBulk = () => {
  const { mutate, ...rest } = useMutate('/residents/bulk', 'PUT')

  const putResidentsBulk = async (data: ICondoResidentsBulkPut) =>
    await mutate({ data })

  return { mutate: putResidentsBulk, ...rest }
}

export const usePostBlockResident = () => {
  const { mutate, ...rest } = useMutate('/residents/block', 'POST')

  const postBlockResident = async (data: ICondoResidentActions) =>
    await mutate({ data })

  return { mutate: postBlockResident, ...rest }
}

/** Aprova o cadastro de um destinatário que aguarda aceite. */
export const usePostApproveResident = () => {
  const { mutate, ...rest } = useMutate('/residents/approve', 'POST')

  const postApproveResident = async (data: ICondoResidentActions) =>
    await mutate({ data })

  return { mutate: postApproveResident, ...rest }
}

/** Nega o cadastro de um destinatário que aguarda aceite. */
export const usePostDenyResident = () => {
  const { mutate, ...rest } = useMutate('/residents/deny', 'POST')

  const postDenyResident = async (data: ICondoResidentActions) =>
    await mutate({ data })

  return { mutate: postDenyResident, ...rest }
}

export const usePostReactivateResident = () => {
  const { mutate, ...rest } = useMutate('/residents/reactivate', 'POST')

  const postReactivateResident = async (data: ICondoResidentActions) =>
    await mutate({ data })

  return { mutate: postReactivateResident, ...rest }
}

export const usePostInactivateResidentService = () => {
  const { mutate, ...rest } = useMutate('/residents/inactivate', 'POST')

  const postInactivateResident = async (data: ICondoResidentActions) =>
    await mutate({ data })

  return { mutate: postInactivateResident, ...rest }
}

export const useGetResidentGroupService = (
  accountId?: string,
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/residents/account/${accountId}/group`, params: { condoId } },
    undefined,
    { enabled: Boolean(accountId && condoId), ...options }
  )

  return { data: data as IResidentGroup, ...rest }
}

export const useGetResidentAccountHistoryService = () => {
  const { mutate, ...rest } = useMutate('/residents/account', 'GET')

  const getAccountHistory = async (
    accountId: string,
    condoId: string,
    limit: number,
    offset: number
  ) =>
    (await mutate({
      url: `/residents/account/${accountId}/history`,
      params: { condoId, limit, offset }
    })) as IResidentHistoryPage | undefined

  return { mutate: getAccountHistory, ...rest }
}

export const useGetResidentHistoryService = () => {
  const { mutate, ...rest } = useMutate('/residents', 'GET')

  const getResidentHistory = async (
    residentId: string,
    limit: number,
    offset: number
  ) =>
    (await mutate({
      url: `/residents/${residentId}/history`,
      params: { limit, offset }
    })) as IResidentHistoryPage | undefined

  return { mutate: getResidentHistory, ...rest }
}

/**
 * @returns 409 quando o telefone já é de outra conta; 403 quando a conta
 * também está em condomínio que quem pede não administra
 */
export const usePutResidentPhoneService = () => {
  const { mutate, ...rest } = useMutate('/residents/account', 'PUT')

  const putResidentPhone = async (
    accountId: string,
    data: IResidentPhoneChangePayload
  ) =>
    (await mutate({
      url: `/residents/account/${accountId}/phone`,
      data
    })) as IResidentPhoneChangeResult | undefined

  return { mutate: putResidentPhone, ...rest }
}

export const usePostResidentSyncService = () => {
  const { mutate, ...rest } = useMutate('/residents/account', 'POST')

  const postResidentSync = async (accountId: string, condoId?: string) =>
    (await mutate({
      url: `/residents/account/${accountId}/sync`,
      data: { condoId }
    })) as IResidentSyncResult | undefined

  return { mutate: postResidentSync, ...rest }
}

/**
 * @returns a conta como item de aprovação; ela espera decisão quando alguma
 * pessoa está aguardando aceite — só bloqueadas, cabe desbloquear. `createdAt`
 * é o do destinatário mais recente: a conta não traz data própria
 */
export const toResidentApprovalItem = (
  account: IResidentPendingAccount
): IResidentApprovalItem => ({
  id: account.accountId,
  platform: 'new',
  name: account.name,
  phone: account.phone,
  unit: account.complement,
  waiting:
    !account.residents.length ||
    account.residents.some(
      (resident) =>
        (resident.residentStatus ?? resident.status) === 'WaitingAgreement'
    ),
  createdAt: account.residents
    .map((resident) => resident.createdAt)
    .filter(Boolean)
    .sort()
    .at(-1),
  residents: account.residents
})

export const useGetResidentsPendingService = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/residents/pending', params: { condoId } },
    undefined,
    { enabled: Boolean(condoId), ...options }
  )

  return { data: data as IResidentPendingAccount[], ...rest }
}

/**
 * @param data `approve: false` apaga a pessoa em todos os condomínios dela
 */
export const usePostResidentsPendingDecideService = () => {
  const { mutate, ...rest } = useMutate('/residents/pending/decide', 'POST')

  const postPendingDecide = async (data: IResidentPendingDecidePayload) =>
    await mutate({ data })

  return { mutate: postPendingDecide, ...rest }
}
