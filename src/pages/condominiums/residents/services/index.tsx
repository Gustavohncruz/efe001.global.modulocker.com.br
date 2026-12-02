/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  toResidentApprovalItem,
  toResidentBulkItem,
  useGetResidentAccountHistoryService,
  useGetResidentGroupService,
  useGetResidentHistoryService,
  useGetResidents,
  useGetResidentsPendingService,
  useGetUnitKind,
  useGetUnitKindValues,
  usePostApproveResident,
  usePostBlockResident,
  usePostDenyResident,
  usePostInactivateResidentService,
  usePostReactivateResident,
  usePostResidentsBulk,
  usePostResidentSearchReindexService,
  usePostResidentSyncService,
  usePostResidentsPendingDecideService,
  usePutResidentPhoneService,
  usePutResidentsBulk,
  useSearchResidentsService
} from '@/services/condominiums'
import {
  toLegacyApprovalItem,
  toLegacyUserFilters,
  toResidentListItem,
  useGetLegacyUserDetailsService,
  useGetLegacyUsersPendingService,
  usePatchLegacyUserService,
  usePostLegacyUserBlockService,
  usePostLegacyUserSendService,
  usePostLegacyUsersPendingDecideService,
  useSearchLegacyUsersService
} from '@/services/legacy'
import type {
  ICondominiumKindUnit,
  ICondominiumUnitResponse,
  IResidentApprovalItem,
  IResidentHistoryEntry,
  IResidentHistoryPage,
  IResidentListItem,
  ResidentPlatform
} from '../../types'
import { toList } from '../../helpers/response-list'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import { PageTitles, useGetFiltersAndOrders } from '@/services/filters'

export const useGetResidentsService = (
  params: (Pagination & { search?: string }) | any,
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: residentsData, info: residentsInfo } = {} as any,
    mutate: getResidents,
    isLoading,
    isValidating
  } = useGetResidents(params, options, condoId)

  return {
    residentsData,
    residentsInfo,
    getResidents,
    loadingResidents: isLoading,
    refreshingResidents: isValidating
  }
}

export const useServicesSearchResidents = (
  params: (Pagination & { search?: string }) | any
) => {
  const {
    data,
    mutate: searchResidents,
    isLoading,
    error
  } = useSearchResidentsService(params)

  const residentsData = useMemo<IResidentListItem[] | undefined>(
    () =>
      data?.data?.map((resident) => ({
        ...resident,
        platform: 'new' as const
      })),
    [data]
  )

  return {
    residentsData,
    residentsInfo: data?.info,
    searchResidents,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingResidents: isLoading && !data,
    refreshingResidents: isLoading,
    residentsError: Boolean(error)
  }
}

/**
 * O que a busca aceita, lido do mesmo descritor que alimenta o drawer de
 * filtros — o ec025 responde 400 à requisição inteira quando recebe um atributo
 * que não conhece, então a listagem descarta antes o que não estiver aqui.
 *
 * @returns os atributos filtráveis e os ordenáveis; vazios enquanto o descritor
 * não chega
 */
export const useServicesResidentFilters = () => {
  const { data } = useGetFiltersAndOrders(PageTitles.CONDO_RESIDENTS)

  const filterableAttributes = useMemo(
    () => new Set<string>((data?.filters ?? []).map((f: any) => f.attribute)),
    [data]
  )

  const orderableAttributes = useMemo(
    () => new Set<string>((data?.orders ?? []).map((o: any) => o.attribute)),
    [data]
  )

  return { filterableAttributes, orderableAttributes }
}

/** Reindexação da busca dos destinatários — restrita ao backoffice. */
export const useServicesResidentReindex = () => {
  const { mutate: postResidentReindex, isLoading: loadingReindex } =
    usePostResidentSearchReindexService()

  return { postResidentReindex, loadingReindex }
}

export const useGetUnitKindsService = (condoId?: string) => {
  const { data, isLoading } = useGetUnitKind(condoId)

  const unitKinds = useMemo<ICondominiumKindUnit[]>(() => {
    return [...toList(data)].sort((a, b) => a.index - b.index)
  }, [data])

  return {
    unitKinds: condoId ? unitKinds : [],
    loadingUnitKinds: isLoading
  }
}

export const useGetUnitValuesService = (condoId?: string) => {
  const { data, isLoading } = useGetUnitKindValues(condoId)

  const unitValues = useMemo<ICondominiumUnitResponse[]>(
    () => toList(data),
    [data]
  )

  return {
    unitValues: condoId ? unitValues : [],
    loadingUnitValues: isLoading
  }
}

/**
 * Os destinatários ativos de um telefone num condomínio — a lista que a edição
 * em lote carrega e devolve inteira.
 */
export const useAccountResidentsService = (
  phone?: string,
  condoId?: string
) => {
  const { data, isLoading, mutate } = useGetResidents(
    { 'phone[eq]': phone, limit: 200 },
    { enabled: Boolean(phone && condoId) },
    condoId
  )

  const residents = useMemo(
    () => (data?.data ?? []).filter((resident) => resident.status === 'Active'),
    [data]
  )

  const bulkItems = useMemo(
    () => residents.map(toResidentBulkItem),
    [residents]
  )

  return {
    residents,
    bulkItems,
    loadingAccountResidents: isLoading,
    refreshAccountResidents: mutate
  }
}

/** Cadastro e edição em lote dos destinatários de um telefone. */
export const useResidentsBulkServices = () => {
  const { mutate: postResidentsBulk, isLoading: loadingPost } =
    usePostResidentsBulk()
  const { mutate: putResidentsBulk, isLoading: loadingPut } =
    usePutResidentsBulk()

  return {
    postResidentsBulk,
    putResidentsBulk,
    loadingBulk: loadingPost || loadingPut
  }
}

export const useResidentActions = () => {
  const { mutate: blockResident, isLoading: loadingBlock } =
    usePostBlockResident()
  const { mutate: reactivateResident, isLoading: loadingReactivate } =
    usePostReactivateResident()
  const { mutate: approveResident, isLoading: loadingApprove } =
    usePostApproveResident()
  const { mutate: denyResident, isLoading: loadingDeny } = usePostDenyResident()
  const { mutate: inactivateResident, isLoading: loadingInactivate } =
    usePostInactivateResidentService()

  return {
    blockResident,
    reactivateResident,
    approveResident,
    denyResident,
    inactivateResident,
    loadingAction:
      loadingBlock ||
      loadingReactivate ||
      loadingApprove ||
      loadingDeny ||
      loadingInactivate
  }
}

export const useServicesSearchLegacyResidents = (
  params: Record<string, any>
) => {
  const legacyParams = useMemo(() => toLegacyUserFilters(params), [params])

  const {
    data,
    mutate: searchLegacyResidents,
    isLoading,
    error
  } = useSearchLegacyUsersService(legacyParams)

  const legacyResidentsData = useMemo<IResidentListItem[] | undefined>(
    () => data?.data?.map(toResidentListItem),
    [data]
  )

  return {
    legacyResidentsData,
    legacyResidentsInfo: data?.info,
    searchLegacyResidents,
    loadingLegacyResidents: isLoading && !data,
    refreshingLegacyResidents: isLoading,
    legacyResidentsError: Boolean(error)
  }
}

export const useServicesResidentGroup = (
  accountId?: string,
  condoId?: string
) => {
  const { data, mutate, isLoading, isValidating, error } =
    useGetResidentGroupService(accountId, condoId)

  return {
    groupData: data,
    getGroup: mutate,
    loadingGroup: isLoading,
    refreshingGroup: isValidating,
    groupError: Boolean(error)
  }
}

const HISTORY_PAGE_SIZE = 20

/**
 * @param fetchPage busca uma página a partir do `offset`
 * @param key muda quando o alvo do histórico muda; vazio não busca
 * @returns as páginas já carregadas, acumuladas para o "Carregar mais"
 */
const useHistoryPages = (
  fetchPage: (offset: number) => Promise<IResidentHistoryPage | undefined>,
  key?: string
) => {
  const [entries, setEntries] = useState<IResidentHistoryEntry[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  const load = useCallback(
    async (offset: number) => {
      setLoading(true)
      setFailed(false)
      try {
        const page = await fetchPage(offset)
        setEntries((prev) => [...(offset ? prev : []), ...(page?.data ?? [])])
        setTotal(page?.info?.total ?? 0)
      } catch {
        setFailed(true)
      } finally {
        setLoading(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  )

  useEffect(() => {
    setEntries([])
    setTotal(0)
    if (key) load(0)
  }, [key, load])

  return {
    historyEntries: entries,
    historyTotal: total,
    hasMoreHistory: entries.length < total,
    loadingHistory: loading,
    historyFailed: failed,
    loadMoreHistory: () => load(entries.length),
    retryHistory: () => load(entries.length),
    reloadHistory: () => load(0)
  }
}

export const useServicesResidentGroupHistory = (
  accountId?: string,
  condoId?: string
) => {
  const { mutate: getAccountHistory } = useGetResidentAccountHistoryService()

  return useHistoryPages(
    (offset) =>
      getAccountHistory(
        accountId ?? '',
        condoId ?? '',
        HISTORY_PAGE_SIZE,
        offset
      ),
    accountId && condoId ? `${accountId}:${condoId}` : undefined
  )
}

export const useServicesResidentHistory = (residentId?: string) => {
  const { mutate: getResidentHistory } = useGetResidentHistoryService()

  return useHistoryPages(
    (offset) => getResidentHistory(residentId ?? '', HISTORY_PAGE_SIZE, offset),
    residentId
  )
}

export const useServicesResidentPhone = () => {
  const { mutate: changeResidentPhone, isLoading: loadingPhone } =
    usePutResidentPhoneService()

  return { changeResidentPhone, loadingPhone }
}

export const useServicesResidentSync = () => {
  const { mutate: syncResidentAccount, isLoading: loadingSyncAccount } =
    usePostResidentSyncService()
  const { mutate: syncLegacyResident, isLoading: loadingSyncLegacy } =
    usePostLegacyUserSendService()

  return {
    syncResidentAccount,
    syncLegacyResident,
    loadingSync: loadingSyncAccount || loadingSyncLegacy
  }
}

export const useServicesLegacyResidentBlock = () => {
  const { mutate: setLegacyResidentBlocked, isLoading: loadingLegacyBlock } =
    usePostLegacyUserBlockService()

  return { setLegacyResidentBlocked, loadingLegacyBlock }
}

export const useServicesResidentApprovals = (
  condoId?: string,
  platform?: ResidentPlatform
) => {
  const newPending = useGetResidentsPendingService(
    platform === 'new' ? condoId : undefined
  )
  const legacyPending = useGetLegacyUsersPendingService(
    platform === 'legacy' ? condoId : undefined
  )

  const source = platform === 'legacy' ? legacyPending : newPending

  const approvalsData = useMemo<IResidentApprovalItem[] | undefined>(() => {
    const items =
      platform === 'legacy'
        ? legacyPending.data?.map(toLegacyApprovalItem)
        : newPending.data?.map(toResidentApprovalItem)

    const sortKey = (item: IResidentApprovalItem) =>
      item.createdAt ?? item.updatedAt ?? ''

    return items?.sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
  }, [platform, legacyPending.data, newPending.data])

  return {
    approvalsData,
    getApprovals: source.mutate,
    loadingApprovals: Boolean(condoId && platform) && source.isLoading,
    refreshingApprovals: source.isValidating,
    approvalsError: Boolean(source.error)
  }
}

export const useServicesResidentApprovalActions = () => {
  const { mutate: decideNew, isLoading: loadingNew } =
    usePostResidentsPendingDecideService()
  const { mutate: decideLegacy, isLoading: loadingLegacy } =
    usePostLegacyUsersPendingDecideService()
  const { mutate: setLegacyBlocked, isLoading: loadingUnblock } =
    usePostLegacyUserBlockService()

  /**
   * @param approve `false` recusa: na plataforma nova apaga a pessoa em todos
   * os condomínios; no legado apaga o usuário
   */
  const decideApproval = (
    item: IResidentApprovalItem,
    condoId: string,
    approve: boolean
  ) =>
    item.platform === 'legacy'
      ? decideLegacy({ condoId, userId: item.id, approve })
      : decideNew({ condoId, accountId: item.id, approve })

  const unblockApproval = (item: IResidentApprovalItem, condoId: string) =>
    item.platform === 'legacy'
      ? setLegacyBlocked(item.id, condoId, false)
      : decideNew({ condoId, accountId: item.id, approve: true })

  return {
    decideApproval,
    unblockApproval,
    loadingApproval: loadingNew || loadingLegacy || loadingUnblock
  }
}

export const useServicesLegacyResident = (residentId?: string) => {
  const { data, isLoading, error, mutate } =
    useGetLegacyUserDetailsService(residentId)
  const { mutate: patchLegacyResident, isLoading: loadingPatch } =
    usePatchLegacyUserService()

  return {
    legacyResident: data,
    getLegacyResident: mutate,
    loadingLegacyResident: isLoading,
    legacyResidentError: Boolean(error),
    patchLegacyResident,
    loadingPatch
  }
}
