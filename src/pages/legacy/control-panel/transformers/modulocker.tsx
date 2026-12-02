/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */

import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { useServicesControlPanel } from '../services'
import { useStatusNotify } from '../hooks/use-status-notify'
import type { IStatusHistory, StatusBridges } from '../../types'

export const useResponseData = (modulocker?: string) => {
  const [cachedDate, setCachedDate] = useState<string | null>(null)

  const navigate = useNavigate()

  const { state } = useLocation()

  const {
    statusHistory,
    getStatusHistory,
    loadingStatusHistory,
    errorStatusHistory,
    statusListHistory,
    getStatusListHistory,
    loadingStatusListHistory,
    statusCached,
    postStatusCached,
    loadingStatusCached,
    errorCached,
  } = useServicesControlPanel()

  const memoIntervals = useMemo(
    () => statusListHistory?.intervals?.[0] ?? '',
    [statusListHistory],
  )

  const memoStatusCached: IStatusHistory = useMemo(() => {
    if (cachedDate !== null && !!statusHistory?.history?.length) {
      return statusHistory?.history[0]
    }
    return statusCached
  }, [cachedDate, statusHistory, statusCached])

  const error = useMemo(
    () => errorCached || errorStatusHistory,
    [errorCached, errorStatusHistory],
  )

  const memoTimestampOffline = useMemo(() => {
    if (!memoIntervals || loadingStatusCached) return false
    if (!memoStatusCached?.timestamp) return true
    const now = dayjs()
    const timestamp = dayjs(memoStatusCached.timestamp)
    return now.diff(timestamp, 'minutes') >= 10
  }, [memoStatusCached, memoIntervals, loadingStatusCached, modulocker])

  const modules: StatusBridges[] = useMemo(() => {
    return memoStatusCached
      ? memoStatusCached?.results?.bridges?.map(
          (bridge: StatusBridges) => bridge,
        )
      : []
  }, [memoStatusCached])

  const boxes = useMemo(() => {
    if (error) return []
    return (
      modules
        ?.map(({ address, boxes }) => {
          if (!boxes || !Array.isArray(boxes)) return []
          return boxes?.map((box) => ({
            ...box,
            address,
          }))
        })
        .flat()
        .filter((box: any) => box?.tag !== 255) ?? []
    )
  }, [modules, error])

  const getData = (value: string) => {
    Promise.all([postStatusCached(value), getStatusListHistory(value)])
  }

  const handlePostStatusCached = () => {
    if (modulocker) {
      getData(modulocker)
      setCachedDate(null)
      return
    }
    return
  }

  const handleChange = (value: string) => {
    navigate(`/legacy/controlpanel/${value}`, { state })
    setCachedDate(null)
    getData(value)
  }

  // Notificação MQTT de novo status: dispara o mesmo fetch HTTP do botão
  // "Atualizar Status" (mesmo mapeamento -> mesmo grid). Não interrompe quem
  // estiver visualizando o histórico.
  useStatusNotify(modulocker, (serialNumber) => {
    if (cachedDate !== null) return
    getData(serialNumber)
  })

  useEffect(() => {
    if (memoTimestampOffline && cachedDate === null) {
      setCachedDate(memoIntervals)
    }
  }, [memoTimestampOffline, memoIntervals])

  useEffect(() => {
    if (modulocker) {
      getData(modulocker)
    }
  }, [modulocker])

  useEffect(() => {
    if (cachedDate && modulocker) {
      getStatusHistory({ serialNumber: modulocker, from: cachedDate })
    }
  }, [cachedDate, modulocker])

  const loading = useMemo(
    () =>
      loadingStatusHistory || loadingStatusListHistory || loadingStatusCached,
    [loadingStatusHistory, loadingStatusListHistory, loadingStatusCached],
  )

  return {
    cachedDate,
    setCachedDate,
    handleChange,
    postStatus: handlePostStatusCached,
    data: memoStatusCached,
    modules: memoStatusCached,
    timestamp: memoTimestampOffline,
    history: statusHistory,
    historySize: statusListHistory,
    boxes,
    loading,
  }
}
