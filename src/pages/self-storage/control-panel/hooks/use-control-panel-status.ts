import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { useServicesCachedStatus } from '../services'
import { getBoxes } from '../transformers'

const OFFLINE_THRESHOLD_MINUTES = 10

export type ModulockerConnection = 'online' | 'offline' | 'history'

/**
 * @returns o status exibido: o do instante escolhido no histórico ou o atual
 */
export const useControlPanelStatus = (serialNumber: string) => {
  const [historyDate, setHistoryDate] = useState<string | null>(null)

  const {
    cachedStatus,
    errorCachedStatus,
    intervals,
    historyStatus,
    getCachedStatus,
    loadingCachedStatus,
    refreshingCachedStatus,
  } = useServicesCachedStatus(serialNumber, historyDate)

  const status =
    historyDate !== null && historyStatus ? historyStatus : cachedStatus?.data

  const boxes = useMemo(
    () => (errorCachedStatus ? [] : getBoxes(status)),
    [status, errorCachedStatus]
  )

  const stale =
    !!cachedStatus?.at &&
    intervals.length > 0 &&
    dayjs().diff(dayjs(cachedStatus.at), 'minute') >= OFFLINE_THRESHOLD_MINUTES

  const connection: ModulockerConnection =
    historyDate !== null || stale
      ? 'history'
      : !errorCachedStatus && cachedStatus?.isConnected
        ? 'online'
        : 'offline'

  return {
    status,
    boxes,
    intervals,
    connection,
    readAt: historyDate ?? cachedStatus?.at,
    historyDate,
    setHistoryDate,
    getStatus: getCachedStatus,
    loadingStatus: loadingCachedStatus,
    refreshingStatus: refreshingCachedStatus,
    mlId: cachedStatus?.id,
  }
}
