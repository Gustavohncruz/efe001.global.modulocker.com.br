import { useEffect, useEffectEvent, useMemo } from 'react'
import {
  useGetModulockersByCondoService,
  useGetUnitDistribution,
  usePutUnitDistribution,
  useSearchCondoModulockers
} from '@/services/condominiums'
import { toList } from '../../../helpers/response-list'
import { useServicesUnitTree } from '../../../helpers/unit-tree'
import { modulesToBuilderSets } from '../../../modulockers/transformers'
import type { BoardLocker } from '../board/distribution-board'

export const useServicesUnitDistribution = (condoId: string) => {
  const { condoName, tree, loadingUnitTree } = useServicesUnitTree(condoId)
  const {
    data: distribution,
    isLoading: loadingDistribution,
    mutate: getDistribution
  } = useGetUnitDistribution(condoId)
  const { data: condoModulockers, isLoading: loadingCondoModulockers } =
    useGetModulockersByCondoService(condoId)

  const distributionSerials = useMemo(
    () => distribution.map((item) => item.serialNumber),
    [distribution]
  )
  const serialsKey = distributionSerials.join(',')

  const { data: devices, mutate: searchDevices } = useSearchCondoModulockers({
    'serialNumber[in]': serialsKey,
    limit: Math.max(distributionSerials.length, 1),
    offset: 0
  })

  const runSearchDevices = useEffectEvent(() => {
    void searchDevices()
  })

  useEffect(() => {
    if (serialsKey) runSearchDevices()
  }, [serialsKey])

  const serials = useMemo(() => {
    const active = new Set(
      toList(condoModulockers)
        .filter((m) => m.state === 'active')
        .map((m) => m.serialNumber)
    )
    return distributionSerials.filter((serialNumber) => active.has(serialNumber))
  }, [distributionSerials, condoModulockers])

  const lockers: BoardLocker[] = useMemo(() => {
    const descriptions = new Map(
      toList(condoModulockers).map((m) => [m.serialNumber, m.description])
    )
    const modules = new Map(
      (devices?.data ?? []).map((device) => [
        device.serialNumber,
        device.modules
      ])
    )
    return serials.map((serialNumber) => ({
      serialNumber,
      description: descriptions.get(serialNumber),
      sets: modulesToBuilderSets(modules.get(serialNumber))
    }))
  }, [serials, condoModulockers, devices])

  return {
    condoName,
    tree,
    distribution,
    serials,
    lockers,
    getDistribution,
    loadingDistribution:
      loadingUnitTree || loadingDistribution || !!loadingCondoModulockers
  }
}

export const useServicesSaveUnitDistribution = () => {
  const { mutate: putDistribution, isLoading: savingDistribution } =
    usePutUnitDistribution()

  return { putDistribution, savingDistribution }
}
