/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useGetParkEvoSimService,
  usePostParkEvoSimSyncService
} from '@/services/dashboard'
import {
  useGetCondoModulockers,
  useGetMlGroups,
  useGetSets,
  usePostCondoModulockerSync,
  usePostModulocker,
  usePutModulocker,
  usePutModulockerConnection,
  usePutModulockerState,
  useSearchCondoModulockers
} from '@/services/condominiums'
import { PageTitles, useGetFiltersAndOrders } from '@/services/filters'
import type { Pagination } from '@/types/common'

export const useServicesSearchModulockers = (
  params: (Pagination & { search?: string }) | any
) => {
  const {
    data,
    mutate: searchModulockers,
    isLoading
  } = useSearchCondoModulockers(params)

  const { data: modulockersData, info: modulockersInfo } = data ?? ({} as any)

  return {
    modulockersData,
    modulockersInfo,
    searchModulockers,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingModulockers: isLoading && !data,
    refreshingModulockers: isLoading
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
export const useServicesModulockerFilters = () => {
  const { data } = useGetFiltersAndOrders(PageTitles.CONDO_MODULOCKERS)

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

/** Sincronização do cadastro de modulockers com a base legada. */
export const useModulockerSyncService = () => {
  const { mutate: postModulockerSync, isLoading: loadingSync } =
    usePostCondoModulockerSync()

  return { postModulockerSync, loadingSync }
}

export const useGetModulockerBySerial = (serialNumber?: string) => {
  const {
    data: { data: modulockers } = {} as any,
    mutate: getModulocker,
    isLoading,
    isValidating
  } = useGetCondoModulockers(
    serialNumber ? { 'serialNumber[eq]': serialNumber } : undefined,
    { enabled: !!serialNumber }
  )

  return {
    modulocker: modulockers?.[0],
    getModulocker,
    loadingModulocker: isLoading,
    refreshingModulocker: isValidating
  }
}

export const useMlGroupOptions = () => {
  const { data: { data: mlGroups } = {} as any, isLoading } = useGetMlGroups()

  const options = useMemo(
    () =>
      (mlGroups ?? [])
        .map((group: any) => ({
          label: group.ownerDescription,
          value: group.ownerId,
          address: group.address || undefined
        }))
        .sort((a: { label: string }, b: { label: string }) =>
          a.label.localeCompare(b.label)
        ),
    [mlGroups]
  )

  return { options, loadingMlGroups: isLoading }
}

export const useGetSetsService = () => {
  const {
    data: { data: setsData } = {} as any,
    isLoading,
    isValidating
  } = useGetSets()

  return { setsData, loadingSets: isLoading, refreshingSets: isValidating }
}

export const useModulockerForm = () => {
  const { mutate: postModulocker, isLoading: loadingPost } = usePostModulocker()
  const { mutate: putModulocker, isLoading: loadingPut } = usePutModulocker()

  return {
    postModulocker,
    putModulocker,
    savingModulocker: loadingPost || loadingPut
  }
}

/** Leitura do chip do device na coleta do watchman. */
export const useModulockerSimService = (serialNumber?: string) => {
  const {
    data: simData,
    isLoading,
    mutate: refreshChip
  } = useGetParkEvoSimService({ enabled: !!serialNumber })

  const chip = useMemo(
    () => simData?.chips?.find((item) => item.serialNumber === serialNumber),
    [simData, serialNumber]
  )

  return { chip, loadingChip: isLoading, refreshChip }
}

export const useModulockerConnectionService = () => {
  const { mutate: putConnection, isLoading: savingConnection } =
    usePutModulockerConnection()
  const { mutate: syncSim, isLoading: syncingSim } =
    usePostParkEvoSimSyncService()

  return { putConnection, savingConnection, syncSim, syncingSim }
}

export const useModulockerStateService = () => {
  const { mutate: putModulockerState, isLoading: savingState } =
    usePutModulockerState()

  return { putModulockerState, savingState }
}
