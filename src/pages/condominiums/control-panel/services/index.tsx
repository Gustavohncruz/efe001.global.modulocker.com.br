import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  usePostGetStatus,
  useGetDeviceStatus,
  useGetDeviceHistory,
  useGetStatusHistory
} from '@/services/condominiums'
import type {
  IDeviceHistory,
  IDeviceHistoryResponse,
  IGetDevicesResponse,
  IProcedureStatusResponse
} from '../types'
import {
  PENDING_EXPIRY_CHECK_INTERVAL_MS,
  PENDING_REFRESH_DELAYS_MS,
  pendingOperationsStore
} from '../store/pending-operations.store'

export interface IRefreshStatusOptions {
  /** Leitura pedida pelo acompanhamento das pendências, não pelo usuário. */
  automatic?: boolean
}

/**
 * @param result resposta do RPC `/mqtt/system-status-read` — o status do
 *   dispositivo vem em `response`, no mesmo formato do `payload` do cache
 * @param serialNumber serial pedido, carimbado no status montado
 * @returns o status no formato da tela, ou `undefined` quando o dispositivo não
 *   respondeu (timeout, offline) e a leitura precisa cair para o cache
 */
const statusFromProcedure = (
  result: IProcedureStatusResponse | undefined,
  serialNumber: string
): IGetDevicesResponse | undefined => {
  const payload = result?.response

  if (!payload?.boxes) return undefined

  return {
    id: '',
    serialNumber,
    payload,
    fetchedAt: new Date().toISOString(),
    ok: true,
    error: null
  }
}

/**
 * Busca o status do modulocker selecionado sempre que o serial muda.
 *
 * A leitura MQTT (`/mqtt/system-status-read`) é síncrona: o status do
 * dispositivo volta na resposta do próprio POST. Ela é a fonte preferida; o
 * `/queue-status` só entra quando o dispositivo não responde, trazendo a última
 * leitura conhecida.
 *
 * A resposta é guardada localmente (e não no `data` do SWR mutation) porque
 * dois pedidos podem estar em voo ao trocar de dispositivo rapidamente: sem o
 * carimbo do pedido, a resposta do serial antigo chegando por último
 * sobrescreve a tela com dados de um modulocker que não está mais selecionado.
 *
 * `automaticRead` diz se o status exibido veio de uma leitura automática do
 * acompanhamento das pendências — o grid preserva a seleção nesse caso.
 */
export const useControlPanelStatus = (serialNumber?: string) => {
  const { mutate: publishRead } = usePostGetStatus()
  const { mutate: getDeviceStatus } = useGetDeviceStatus()

  const [status, setStatus] = useState<IGetDevicesResponse | undefined>()
  const [loadingStatus, setLoadingStatus] = useState(false)
  const [automaticRead, setAutomaticRead] = useState(false)

  // Identifica o pedido em voo: só a resposta do pedido mais recente é aceita.
  const requestId = useRef(0)

  const loadedSerial = useRef<string | undefined>(undefined)

  const refreshStatus = useCallback((options?: IRefreshStatusOptions) => {
    requestId.current += 1
    const current = requestId.current

    if (loadedSerial.current !== serialNumber) {
      setStatus(undefined)
      setAutomaticRead(false)
    }

    if (!serialNumber) {
      loadedSerial.current = undefined
      setLoadingStatus(false)
      return
    }

    setLoadingStatus(true)

    Promise.all([
      publishRead({ serialNumber }).catch(() => undefined),
      getDeviceStatus(serialNumber).catch(() => undefined)
    ])
      .then(([procedure, queued]) => {
        if (current !== requestId.current) return

        const result =
          statusFromProcedure(procedure, serialNumber) ?? queued?.status

        if (result) loadedSerial.current = serialNumber
        setStatus(result)
        setAutomaticRead(!!options?.automatic)
      })
      .finally(() => {
        if (current !== requestId.current) return
        setLoadingStatus(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  useEffect(() => {
    refreshStatus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  return { status, loadingStatus, refreshStatus, automaticRead }
}

/**
 * Gerencia o histórico de status do modulocker: lista as amostras (datas) e,
 * ao selecionar uma, recupera o snapshot daquele momento. Selecionar a amostra
 * ativa volta a exibir o status atual (activeHistoryDate = null).
 *
 * Vale o mesmo cuidado do status ao vivo: lista e snapshot são carimbados com
 * o pedido que os originou para não misturar dispositivos/amostras.
 */
export const useControlPanelHistory = (serialNumber?: string) => {
  const { mutate: getDeviceHistory } = useGetDeviceHistory()
  const { mutate: getStatusHistory } = useGetStatusHistory()

  const [historyData, setHistoryData] = useState<
    IDeviceHistoryResponse | undefined
  >()
  const [snapshot, setSnapshot] = useState<IGetDevicesResponse | undefined>()
  const [activeHistoryDate, setActiveHistoryDate] = useState<string | null>(null)
  const [loadingList, setLoadingList] = useState(false)
  const [loadingSnapshot, setLoadingSnapshot] = useState(false)

  const listRequestId = useRef(0)
  const snapshotRequestId = useRef(0)

  useEffect(() => {
    listRequestId.current += 1
    const current = listRequestId.current

    // Troca de dispositivo zera lista, snapshot e seleção de uma só vez.
    snapshotRequestId.current += 1
    setActiveHistoryDate(null)
    setSnapshot(undefined)
    setHistoryData(undefined)
    setLoadingSnapshot(false)

    if (!serialNumber) {
      setLoadingList(false)
      return
    }

    setLoadingList(true)

    getDeviceHistory(serialNumber)
      .then((response) => {
        if (current !== listRequestId.current) return
        setHistoryData(response)
      })
      .catch(() => {
        if (current !== listRequestId.current) return
        setHistoryData(undefined)
      })
      .finally(() => {
        if (current !== listRequestId.current) return
        setLoadingList(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  // Amostras ordenadas do mais recente para o mais antigo.
  const historyItems = useMemo(() => {
    const list = historyData?.data ?? []
    return [...list].sort(
      (a, b) => new Date(b.fetchedAt).getTime() - new Date(a.fetchedAt).getTime()
    )
  }, [historyData])

  const selectHistory = useCallback(
    (item: IDeviceHistory) => {
      snapshotRequestId.current += 1
      const current = snapshotRequestId.current

      // Clicar na amostra ativa volta a exibir o status atual.
      if (activeHistoryDate === item.fetchedAt) {
        setActiveHistoryDate(null)
        setSnapshot(undefined)
        setLoadingSnapshot(false)
        return
      }

      setActiveHistoryDate(item.fetchedAt)
      setSnapshot(undefined)
      setLoadingSnapshot(true)

      getStatusHistory(item.id)
        .then((response) => {
          if (current !== snapshotRequestId.current) return
          if (!response?.payload) {
            setActiveHistoryDate(null)
            setSnapshot(undefined)
            return
          }
          setSnapshot(response)
        })
        .catch(() => {
          if (current !== snapshotRequestId.current) return
          setActiveHistoryDate(null)
          setSnapshot(undefined)
        })
        .finally(() => {
          if (current !== snapshotRequestId.current) return
          setLoadingSnapshot(false)
        })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeHistoryDate]
  )

  // Volta a exibir o status ao vivo (limpa a amostra selecionada).
  const clearHistory = useCallback(() => {
    snapshotRequestId.current += 1
    setActiveHistoryDate(null)
    setSnapshot(undefined)
    setLoadingSnapshot(false)
  }, [])

  return {
    historyItems,
    activeHistoryDate,
    selectHistory,
    clearHistory,
    // Só devolve o snapshot quando há uma amostra selecionada.
    historyStatus: activeHistoryDate ? snapshot : undefined,
    loadingHistory: loadingList || loadingSnapshot
  }
}

/** Há ação aceita no dispositivo aguardando a leitura que a confirme? */
const hasAwaitingConfirmation = (serialNumber?: string) =>
  Object.values(pendingOperationsStore.getState().operations).some(
    (operation) =>
      operation.serialNumber === serialNumber && operation.phase === 'pending'
  )

/**
 * Acompanha as ações do grid até a leitura de status confirmá-las.
 *
 * Cada status ao vivo novo é conferido contra as pendências do dispositivo.
 * A cada aceite do dispositivo, agenda leituras sob demanda (o mesmo
 * `refreshStatus` do painel, que usa o `/mqtt/system-status-read`) nos atrasos
 * de `PENDING_REFRESH_DELAYS_MS`, sem repetir depois. Uma tentativa é pulada
 * quando já não há pendência ou quando há leitura em voo. Até o teto, quando
 * a pendência vira "sem confirmação", só roda a checagem local.
 */
export const usePendingOperationsWatch = (
  serialNumber: string | undefined,
  status: IGetDevicesResponse | undefined,
  loadingStatus: boolean,
  refreshStatus: (options?: IRefreshStatusOptions) => void
) => {
  const confirm = pendingOperationsStore((state) => state.confirm)
  const expire = pendingOperationsStore((state) => state.expire)
  const acceptedAt = pendingOperationsStore((state) => state.acceptedAt)
  const hasPending = pendingOperationsStore((state) =>
    Object.values(state.operations).some(
      (operation) =>
        operation.serialNumber === serialNumber &&
        operation.phase === 'pending'
    )
  )

  const refreshRef = useRef(refreshStatus)
  const loadingRef = useRef(loadingStatus)
  useEffect(() => {
    refreshRef.current = refreshStatus
    loadingRef.current = loadingStatus
  }, [refreshStatus, loadingStatus])

  useEffect(() => {
    if (serialNumber) confirm(serialNumber, status)
  }, [serialNumber, status, confirm])

  // Tentativas agendadas; a troca de dispositivo e a saída da tela as cancelam.
  const attempts = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => {
    const scheduled = attempts.current
    return () => {
      scheduled.forEach(clearTimeout)
      scheduled.length = 0
    }
  }, [serialNumber])

  // Só reage a aceites novos: o valor de quando a tela montou não dispara.
  const seenAcceptedAt = useRef(acceptedAt)
  useEffect(() => {
    if (acceptedAt === seenAcceptedAt.current) return
    seenAcceptedAt.current = acceptedAt

    PENDING_REFRESH_DELAYS_MS.forEach((delay) => {
      attempts.current.push(
        setTimeout(() => {
          if (!hasAwaitingConfirmation(serialNumber) || loadingRef.current) {
            return
          }
          refreshRef.current({ automatic: true })
        }, delay)
      )
    })
  }, [acceptedAt, serialNumber])

  useEffect(() => {
    if (!hasPending) return

    const timer = setInterval(
      () => expire(Date.now()),
      PENDING_EXPIRY_CHECK_INTERVAL_MS
    )

    return () => clearInterval(timer)
  }, [hasPending, expire])
}
