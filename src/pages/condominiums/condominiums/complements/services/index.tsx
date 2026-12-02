import { useMemo } from 'react'
import {
  useGetComplementKinds,
  useGetUnitKind,
  useGetUnitKindValues,
  usePostUnitKind,
  usePostUnitKindValues,
} from '@/services/condominiums'
import type {
  ICondominiumKindUnit,
  ICondominiumUnitResponse,
} from '../../../types'
import { toList } from '../../../helpers/response-list'

export const useGetUnitKindsService = (condoId?: string) => {
  const { data, mutate, ...rest } = useGetUnitKind(condoId)

  const unitKinds = useMemo<ICondominiumKindUnit[]>(() => toList(data), [data])

  return {
    unitKinds: condoId ? unitKinds : [],
    refetchUnitKinds: mutate,
    ...rest,
  }
}

/** Catálogo de tipos de complemento disponíveis. */
export const useGetComplementKindsService = () => {
  const { data, ...rest } = useGetComplementKinds()

  return {
    complementKinds: data?.data ?? [],
    ...rest,
  }
}

export const useGetUnitValuesService = (condoId?: string) => {
  const { data, mutate, ...rest } = useGetUnitKindValues(condoId)

  const units = useMemo<ICondominiumUnitResponse[]>(() => toList(data), [data])

  return {
    units: condoId ? units : [],
    refetchUnits: mutate,
    ...rest,
  }
}

/** Ações de escrita das etapas de complementos. */
export const useComplementActions = () => {
  const { mutate: postUnitKind, isLoading: loadingUnitKind } = usePostUnitKind()

  const { mutate: postUnitKindValues, isLoading: loadingUnitKindValues } =
    usePostUnitKindValues()

  return {
    postUnitKind,
    loadingUnitKind,
    postUnitKindValues,
    loadingUnitKindValues,
  }
}
