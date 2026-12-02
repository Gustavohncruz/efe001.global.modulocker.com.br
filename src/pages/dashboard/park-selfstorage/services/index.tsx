import { useMemo } from 'react'
import {
  useGetParkSelfStorageCheckoutTotalService,
  useGetParkSelfStorageCheckoutsService
} from '@/services/dashboard'
import { useGetBilling, useGetGVModulockers } from '@/services/self-storage'
import { useLoginStore } from '@/store'
import type {
  CheckoutStatusKey,
  ParkSelfStorageCheckout,
  ParkSelfStorageFilter,
  ParkSelfStorageRange
} from '@/pages/dashboard/types'

const REFRESH_INTERVAL_MS = 60_000
const ULTIMOS = 10
const LIMITE_RECORTE = 1000

const STATUS_ESTORNO: CheckoutStatusKey[] = ['WaitingDevolving', 'Devolved']

const useIsBackoffice = () =>
  useLoginStore().currentAccount?.type === 'backoffice'

const linhas = (resposta?: { data?: ParkSelfStorageCheckout[] }) =>
  resposta?.data ?? []

export const useServicesGetParkSelfStorageModulockers = () => {
  const { data, isLoading, isValidating, mutate } = useGetGVModulockers(
    { limit: 9999, 'order[asc]': 'serialNumber' },
    { refreshInterval: REFRESH_INTERVAL_MS }
  )

  const modulockers = useMemo(() => data?.data ?? [], [data])

  const resumo = useMemo(() => {
    const online = modulockers.filter((ml) => ml.online).length
    return {
      total: modulockers.length,
      online,
      offline: modulockers.length - online
    }
  }, [modulockers])

  const serialPorId = useMemo(
    () => new Map(modulockers.map((ml) => [ml.id, ml.serialNumber])),
    [modulockers]
  )

  return {
    modulockers,
    resumoModulockers: data ? resumo : undefined,
    serialPorId,
    loadingModulockers: isLoading,
    refreshingModulockers: isValidating,
    refreshModulockers: mutate
  }
}

export const useServicesGetParkSelfStorageBilling = (
  range: ParkSelfStorageRange
) => {
  const { data, isLoading, isValidating } = useGetBilling({
    period: 'custom',
    ...range
  })

  return {
    billing: data,
    loadingBilling: isLoading,
    refreshingBilling: isValidating
  }
}

export const useServicesGetParkSelfStorageCounts = (
  range: ParkSelfStorageRange
) => {
  const isBackoffice = useIsBackoffice()

  const aguardandoEstorno = useGetParkSelfStorageCheckoutTotalService(
    'WaitingDevolving',
    range
  )
  const devolvidos = useGetParkSelfStorageCheckoutTotalService(
    'Devolved',
    range
  )
  const naoRecebidos = useGetParkSelfStorageCheckoutTotalService(
    'FailedToReceive',
    range
  )
  const naoSolicitados = useGetParkSelfStorageCheckoutTotalService(
    'FailedToRequestPayment',
    range,
    { enabled: isBackoffice }
  )

  const todas = [aguardandoEstorno, devolvidos, naoRecebidos, naoSolicitados]

  return {
    estornos: aguardandoEstorno.data + devolvidos.data,
    aguardandoEstorno: aguardandoEstorno.data,
    falhasPagamento: naoRecebidos.data + naoSolicitados.data,
    loadingCounts: todas.some((consulta) => consulta.isLoading),
    refreshingCounts: todas.some((consulta) => consulta.isValidating)
  }
}

export const useServicesGetParkSelfStorageLatest = () => {
  const isBackoffice = useIsBackoffice()

  const aguardandoEstorno = useGetParkSelfStorageCheckoutsService({
    status: 'WaitingDevolving',
    limit: ULTIMOS,
    order: 'devolvedAt'
  })
  const devolvidos = useGetParkSelfStorageCheckoutsService({
    status: 'Devolved',
    limit: ULTIMOS,
    order: 'devolvedAt'
  })
  const naoRecebidos = useGetParkSelfStorageCheckoutsService({
    status: 'FailedToReceive',
    limit: ULTIMOS
  })
  const naoSolicitados = useGetParkSelfStorageCheckoutsService(
    { status: 'FailedToRequestPayment', limit: ULTIMOS },
    { enabled: isBackoffice }
  )

  const ultimosEstornos = useMemo(
    () => [...linhas(aguardandoEstorno.data), ...linhas(devolvidos.data)],
    [aguardandoEstorno.data, devolvidos.data]
  )
  const ultimasFalhas = useMemo(
    () => [...linhas(naoRecebidos.data), ...linhas(naoSolicitados.data)],
    [naoRecebidos.data, naoSolicitados.data]
  )

  return {
    ultimosEstornos,
    ultimasFalhas,
    loadingEstornos: aguardandoEstorno.isLoading || devolvidos.isLoading,
    refreshingEstornos:
      aguardandoEstorno.isValidating || devolvidos.isValidating,
    loadingFalhas: naoRecebidos.isLoading || naoSolicitados.isLoading,
    refreshingFalhas: naoRecebidos.isValidating || naoSolicitados.isValidating,
    refreshLatest: () =>
      Promise.all(
        [aguardandoEstorno, devolvidos, naoRecebidos, naoSolicitados].map(
          (consulta) => consulta.mutate()
        )
      )
  }
}

/**
 * @param range só os checkouts criados nesta janela entram no recorte
 * @returns ids dos modulockers com checkout de estorno ou de falha na janela
 */
export const useServicesGetParkSelfStorageCheckoutModulockers = (
  filtro: ParkSelfStorageFilter,
  range: ParkSelfStorageRange
) => {
  const isBackoffice = useIsBackoffice()
  const estornos = filtro === 'estornos'
  const falhas = filtro === 'falhas-pagamento'

  const primeiro = useGetParkSelfStorageCheckoutsService(
    {
      status: estornos ? STATUS_ESTORNO[0] : 'FailedToReceive',
      limit: LIMITE_RECORTE,
      range
    },
    { enabled: estornos || falhas }
  )
  const segundo = useGetParkSelfStorageCheckoutsService(
    {
      status: estornos ? STATUS_ESTORNO[1] : 'FailedToRequestPayment',
      limit: LIMITE_RECORTE,
      range
    },
    { enabled: estornos || (falhas && isBackoffice) }
  )

  const idsComPagamento = useMemo(
    () =>
      new Set(
        [...linhas(primeiro.data), ...linhas(segundo.data)].map(
          (checkout) => checkout.modulockerId
        )
      ),
    [primeiro.data, segundo.data]
  )

  return {
    idsComPagamento,
    loadingCheckouts: primeiro.isLoading || segundo.isLoading,
    refreshingCheckouts: primeiro.isValidating || segundo.isValidating
  }
}
