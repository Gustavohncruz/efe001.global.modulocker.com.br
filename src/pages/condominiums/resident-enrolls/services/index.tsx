/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useGetResidentPreEnrollService,
  useGetResidentPreEnrollsService,
  useGetUnitKind,
  useGetUnitKindValues,
  usePostResidentPreEnrollService,
  useResyncResidentPreEnrollService,
  useSearchResidentPreEnrollsService
} from '@/services/condominiums'
import type { CustomSWRConfiguration } from '@/types/common'
import type {
  ICondominiumKindUnit,
  ICondominiumUnitResponse,
  IPreEnrollDetail,
  IPreEnrollSyncRow
} from '../../types'
import { toList } from '../../helpers/response-list'

export const useServicesGetPreEnrolls = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: preEnrollsData,
    mutate: getPreEnrolls,
    isLoading,
    isValidating
  } = useGetResidentPreEnrollsService(condoId, options)

  return {
    preEnrollsData,
    getPreEnrolls,
    loadingPreEnrolls: isLoading,
    refreshingPreEnrolls: isValidating
  }
}

const statusOf = (error: unknown) =>
  (error as { response?: { status?: number } } | undefined)?.response?.status

const toSyncRows = (detail?: IPreEnrollDetail): IPreEnrollSyncRow[] =>
  (detail?.residents ?? []).flatMap((resident, index) => {
    const residentKey = resident.identifierId ?? String(index)
    const base = {
      condoName: detail?.condo?.name ?? '',
      residentName: resident.name
    }

    if (!resident.modulockers?.length) return [{ ...base, key: residentKey }]

    return resident.modulockers.map((sync) => ({
      ...base,
      key: `${residentKey}-${sync.serialNumber}`,
      serialNumber: sync.serialNumber,
      description: detail?.modulockers.find(
        (device) => device.serialNumber === sync.serialNumber
      )?.description,
      sync
    }))
  })

export const useServicesGetPreEnrollDetail = (id?: string) => {
  const {
    data: preEnrollDetail,
    mutate: getPreEnrollDetail,
    error,
    isLoading,
    isValidating
  } = useGetResidentPreEnrollService(id)

  const preEnrollSyncRows = useMemo(
    () => toSyncRows(preEnrollDetail),
    [preEnrollDetail]
  )

  return {
    preEnrollDetail,
    preEnrollSyncRows,
    getPreEnrollDetail,
    preEnrollDetailFailed: Boolean(error) && statusOf(error) !== 404,
    loadingPreEnrollDetail: isLoading,
    refreshingPreEnrollDetail: isValidating
  }
}

export const useServicesPreEnrollForm = () => {
  const { mutate: postPreEnroll, isLoading: loadingPost } =
    usePostResidentPreEnrollService()

  return { postPreEnroll, loadingPreEnrollForm: loadingPost }
}

export const useServicesResyncPreEnroll = () => {
  const { mutate: resyncPreEnroll, isLoading: loadingResync } =
    useResyncResidentPreEnrollService()

  return { resyncPreEnroll, loadingResync }
}

export const useServicesUnitStructure = (condoId?: string) => {
  const { data: kindsData, isLoading: loadingKinds } = useGetUnitKind(condoId)
  const { data: valuesData, isLoading: loadingValues } =
    useGetUnitKindValues(condoId)

  const unitKinds = useMemo<ICondominiumKindUnit[]>(() => {
    return [...toList(kindsData)].sort((a, b) => a.index - b.index)
  }, [kindsData])

  const unitValues = useMemo<ICondominiumUnitResponse[]>(
    () => toList(valuesData),
    [valuesData]
  )

  return {
    unitKinds: condoId ? unitKinds : [],
    unitValues: condoId ? unitValues : [],
    loadingUnitStructure: loadingKinds || loadingValues
  }
}

export const useServicesSearchPreEnrolls = (params: any) => {
  const {
    data,
    mutate: searchPreEnrolls,
    isLoading
  } = useSearchResidentPreEnrollsService(params)

  const { data: preEnrollsData, info: preEnrollsInfo } = data ?? ({} as any)

  return {
    preEnrollsData,
    preEnrollsInfo,
    searchPreEnrolls,
    loadingSearch: isLoading && !data,
    refreshingSearch: isLoading
  }
}
