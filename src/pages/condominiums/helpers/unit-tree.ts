import { useMemo } from 'react'
import { useGetUnitKind, useGetUnitKindValues } from '@/services/condominiums'
import type { IUnitKindValueNode } from '../types'
import { useServicesCondoContext } from './condo-context'
import { toList } from './response-list'
import { buildTree } from './unit-board'

export const useServicesUnitTree = (condoId: string) => {
  const { condo, condoName, loadingCondo } = useServicesCondoContext(condoId)
  const { data: kindsData, isLoading: loadingKinds } = useGetUnitKind(condoId)
  const { data: kindValuesData, isLoading: loadingKindValues } =
    useGetUnitKindValues(condoId)

  const kinds = useMemo(
    () =>
      [...toList(kindsData)].sort((a, b) => (a.index ?? 0) - (b.index ?? 0)),
    [kindsData]
  )

  const tree = useMemo(
    () =>
      buildTree(
        condo?.name ?? '',
        toList(kindValuesData) as IUnitKindValueNode[],
        kinds
      ),
    [condo, kindValuesData, kinds]
  )

  return {
    condoName,
    kinds,
    tree,
    loadingCondo,
    loadingUnitTree: loadingKinds || loadingKindValues
  }
}
