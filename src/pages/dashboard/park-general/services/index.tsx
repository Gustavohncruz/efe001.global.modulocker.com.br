import { useMemo } from 'react'
import {
  MODEM_FLEET_LIMIT,
  useSearchModemsService
} from '@/services/network-devices'
import { useParkHealth } from '@/pages/dashboard/park-health/hooks/use-park-health'
import { useServicesGetParkEvoSnapshot } from '@/pages/dashboard/park-evo/services'
import { useServicesGetParkSelfStorageModulockers } from '@/pages/dashboard/park-selfstorage/services'
import { contagemDeModems, contagemPorOnline } from '../helpers'

const REFRESH_INTERVAL_MS = 60_000

export const useServicesGetParkGeneralLegacy = () => {
  const { summary, isLoading, refresh } = useParkHealth()

  const contagem = useMemo(
    () =>
      summary
        ? contagemPorOnline(
            summary.total,
            summary.total - summary.polling.naoResponderam
          )
        : undefined,
    [summary]
  )

  return {
    legado: contagem,
    janelaLegado: summary?.polling.janelaMinutos,
    loadingLegado: isLoading,
    refreshLegado: refresh
  }
}

export const useServicesGetParkGeneralEvo = () => {
  const { snapshot, loadingSnapshot, refreshingSnapshot, refreshSnapshot } =
    useServicesGetParkEvoSnapshot()

  const contagem = useMemo(
    () =>
      contagemPorOnline(snapshot?.parque.total, snapshot?.conectividade.online),
    [snapshot]
  )

  return {
    evo: contagem,
    evoIndisponivel: !!snapshot?.conectividade.indisponivel,
    loadingEvo: loadingSnapshot,
    refreshingEvo: refreshingSnapshot,
    refreshEvo: refreshSnapshot
  }
}

export const useServicesGetParkGeneralSelfStorage = () => {
  const {
    resumoModulockers,
    loadingModulockers,
    refreshingModulockers,
    refreshModulockers
  } = useServicesGetParkSelfStorageModulockers()

  return {
    guardaVolumes: resumoModulockers,
    loadingGuardaVolumes: loadingModulockers,
    refreshingGuardaVolumes: refreshingModulockers,
    refreshGuardaVolumes: refreshModulockers
  }
}

export const useServicesGetParkGeneralModems = () => {
  const { data, isLoading, isValidating, mutate } = useSearchModemsService(
    { limit: MODEM_FLEET_LIMIT, offset: 0 },
    { refreshInterval: REFRESH_INTERVAL_MS }
  )

  const { contagem, parcial } = useMemo(
    () => contagemDeModems(data?.data, data?.info?.total),
    [data]
  )

  return {
    modems: contagem,
    modemsParcial: parcial,
    loadingModems: isLoading,
    refreshingModems: isValidating,
    refreshModems: mutate
  }
}
