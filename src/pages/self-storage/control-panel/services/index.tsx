import {
  useDownloadAtrioSyslogService,
  useGetAtrioArgusFrameService,
  useGetAtrioCachedHistoryService,
  useGetAtrioCachedIntervalsService,
  useGetAtrioCachedStatusService,
  useGetAtrioDeviceSettingsService,
  useGetAtrioEventsService,
  useGetAtrioPagesTimeoutService,
  useGetAtrioRequestService,
  useGetAtrioSyslogService,
  useGetDeviceDatabasesService,
  useGetGvModulockerOptionsService,
  useGetGvSetBySerialService,
  useGetSelfStorageApksService,
  usePostAtrioArgusControlService,
  usePostAtrioArgusInputService,
  usePostAtrioDeviceSettingsService,
  usePostAtrioDownloadDbService,
  usePostAtrioExecuteSqlService,
  usePostAtrioOpenAndroidSettingsService,
  usePostAtrioPagesTimeoutService,
  usePostAtrioReadNetworkAdaptersService,
  usePostAtrioResetAndroidService,
  usePostAtrioResetAppService,
  usePostAtrioScheduledResetService,
  usePostAtrioShellService,
  usePostAtrioUpdateApkService,
  usePostAtrioUploadDbService,
  usePostCancelTransactionsService,
  usePostLockBoxesService,
  usePostRestoreTamperedRentService,
  usePostUnlockBoxesService,
} from '@/services/self-storage'
import type {
  IAtrioOffsetParams,
  IAtrioRequest,
  IAtrioShellPayload,
} from '../types'

const ATRIO_REQUEST_POLL_MS = 1000
const ATRIO_REQUEST_WAIT_MS = 60000
const ARGUS_FRAME_INTERVAL_MS = 1000

/**
 * @param historyDate instante do histórico escolhido; `null` é o status atual
 */
export const useServicesCachedStatus = (
  serialNumber?: string,
  historyDate?: string | null
) => {
  const status = useGetAtrioCachedStatusService(serialNumber)
  const intervals = useGetAtrioCachedIntervalsService(serialNumber)
  const history = useGetAtrioCachedHistoryService(serialNumber, historyDate)

  return {
    cachedStatus: status.data,
    errorCachedStatus: status.error,
    intervals: intervals.data?.intervals ?? [],
    historyStatus: history.data?.history?.[0]?.status,
    getCachedStatus: () => Promise.all([status.mutate(), intervals.mutate()]),
    loadingCachedStatus:
      status.isLoading || intervals.isLoading || history.isLoading,
    refreshingCachedStatus:
      status.isValidating || intervals.isValidating || history.isValidating,
  }
}

export const useServicesModulockerOptions = () => {
  const { data, isLoading } = useGetGvModulockerOptionsService()

  return {
    modulockers: data?.data ?? [],
    loadingModulockers: isLoading,
  }
}

export const useServicesResetApp = () => {
  const { mutate: postResetApp, isLoading: loadingResetApp } =
    usePostAtrioResetAppService()

  return { postResetApp, loadingResetApp }
}

export const useServicesBoxActions = () => {
  const { mutate: postLockBoxes, isLoading: loadingLock } =
    usePostLockBoxesService()

  const { mutate: postUnlockBoxes, isLoading: loadingUnlock } =
    usePostUnlockBoxesService()

  const { mutate: postCancelTransactions, isLoading: loadingCancel } =
    usePostCancelTransactionsService()

  const { mutate: postRestoreTamperedRent, isLoading: loadingRestore } =
    usePostRestoreTamperedRentService()

  return {
    postLockBoxes,
    postUnlockBoxes,
    postCancelTransactions,
    postRestoreTamperedRent,
    loadingBoxActions:
      loadingLock || loadingUnlock || loadingCancel || loadingRestore,
  }
}

export const useServicesGvSet = (serialNumber?: string) => {
  const { data, isLoading, isValidating } =
    useGetGvSetBySerialService(serialNumber)

  return {
    set: data?.data?.[0],
    loadingSet: isLoading,
    refreshingSet: isValidating,
  }
}

export const useServicesDeviceSettings = (serialNumber: string) => {
  const { data, mutate, isLoading, isValidating } =
    useGetAtrioDeviceSettingsService(serialNumber)

  const { mutate: writeDeviceSettings, isLoading: loadingWriteDeviceSettings } =
    usePostAtrioDeviceSettingsService()

  return {
    deviceSettings: data?.data,
    getDeviceSettings: () => mutate(),
    loadingDeviceSettings: isLoading,
    refreshingDeviceSettings: isValidating,
    writeDeviceSettings,
    loadingWriteDeviceSettings,
  }
}

export const useServicesQuerySql = () => {
  const { data, mutate: executeSql, isLoading } = usePostAtrioExecuteSqlService()

  return {
    sqlResult: data?.data,
    executeSql,
    loadingExecuteSql: isLoading,
  }
}

export const useServicesPagesTimeout = (serialNumber: string) => {
  const { data, mutate, isLoading, isValidating } =
    useGetAtrioPagesTimeoutService(serialNumber)

  const { mutate: writePagesTimeout, isLoading: loadingWritePagesTimeout } =
    usePostAtrioPagesTimeoutService()

  return {
    pagesTimeout: data?.data,
    getPagesTimeout: () => mutate(),
    loadingPagesTimeout: isLoading,
    refreshingPagesTimeout: isValidating,
    writePagesTimeout,
    loadingWritePagesTimeout,
  }
}

export const useServicesResetAndroid = () => {
  const { mutate: resetAndroid, isLoading: loadingResetAndroid } =
    usePostAtrioResetAndroidService()

  return { resetAndroid, loadingResetAndroid }
}

export const useServicesUploadDb = () => {
  const { mutate: uploadDb, isLoading: loadingUploadDb } =
    usePostAtrioUploadDbService()

  return { uploadDb, loadingUploadDb }
}

export const useServicesDeviceDatabases = (mlId?: string) => {
  const { data, mutate, isLoading, isValidating } =
    useGetDeviceDatabasesService(mlId)

  const { mutate: downloadDb, isLoading: loadingDownloadDb } =
    usePostAtrioDownloadDbService()

  return {
    databases: data ?? [],
    getDatabases: () => mutate(),
    loadingDatabases: isLoading,
    refreshingDatabases: isValidating,
    downloadDb,
    loadingDownloadDb,
  }
}

export const useServicesApks = () => {
  const { data, mutate, isLoading, isValidating } =
    useGetSelfStorageApksService()

  const { mutate: updateApk, isLoading: loadingUpdateApk } =
    usePostAtrioUpdateApkService()

  return {
    apks: data?.data ?? [],
    getApks: () => mutate(),
    loadingApks: isLoading,
    refreshingApks: isValidating,
    updateApk,
    loadingUpdateApk,
  }
}

/**
 * @returns o `result` do pedido concluído
 * @throws com a mensagem para o usuário quando o pedido falhou ou o equipamento
 * não respondeu dentro da espera
 */
export const atrioRequestResult = <R,>(request: IAtrioRequest<R>) => {
  if (request.state === 'Done') return request.result as R

  throw new Error(
    request.state === 'Failed'
      ? request.errorMessage || 'O equipamento não executou o pedido.'
      : 'O equipamento ainda não respondeu. O resultado chega pelo sininho.'
  )
}

export const useServicesAtrioRequest = () => {
  const { mutate: getAtrioRequest } = useGetAtrioRequestService()

  /**
   * @param pending o POST que criou o pedido
   * @returns o `result` do pedido, depois de acompanhá-lo até `Done`/`Failed`
   */
  const runAtrioRequest = async <R,>(pending: Promise<IAtrioRequest<R>>) => {
    let request = await pending
    const deadline = Date.now() + ATRIO_REQUEST_WAIT_MS

    while (
      (request.state === 'Pending' || request.state === 'Running') &&
      Date.now() < deadline
    ) {
      await new Promise((resolve) => setTimeout(resolve, ATRIO_REQUEST_POLL_MS))
      request = (await getAtrioRequest(request.id)) as IAtrioRequest<R>
    }

    return atrioRequestResult(request)
  }

  return { runAtrioRequest }
}

export const useServicesAtrioShell = () => {
  const { mutate: postShell } = usePostAtrioShellService()
  const { runAtrioRequest } = useServicesAtrioRequest()

  const runShell = (payload: IAtrioShellPayload) =>
    runAtrioRequest(postShell(payload))

  return { runShell }
}

export const useServicesAtrioOperations = () => {
  const { mutate: postScheduledReset } = usePostAtrioScheduledResetService()
  const { mutate: postReadNetworkAdapters } =
    usePostAtrioReadNetworkAdaptersService()
  const { mutate: postOpenAndroidSettings } =
    usePostAtrioOpenAndroidSettingsService()
  const { runAtrioRequest } = useServicesAtrioRequest()

  return {
    scheduledReset: (...args: Parameters<typeof postScheduledReset>) =>
      runAtrioRequest(postScheduledReset(...args)),
    readNetworkAdapters: (serialNumber: string) =>
      runAtrioRequest(postReadNetworkAdapters(serialNumber)),
    openAndroidSettings: (...args: Parameters<typeof postOpenAndroidSettings>) =>
      runAtrioRequest(postOpenAndroidSettings(...args)),
  }
}

/**
 * @param active enquanto ligado, refaz o polling do último quadro (~1 fps)
 * @returns o quadro atual já como data-URL pronta para o `<img>`
 */
export const useServicesAtrioArgusStream = (
  serialNumber: string,
  active: boolean
) => {
  const { data } = useGetAtrioArgusFrameService(serialNumber, {
    enabled: active && !!serialNumber,
    refreshInterval: ARGUS_FRAME_INTERVAL_MS,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  })

  const frame = data && !Array.isArray(data) ? data : null

  return {
    frameDataUrl: frame
      ? `data:image/${frame.format};base64,${frame.image}`
      : null,
  }
}

export const useServicesAtrioArgusControl = () => {
  const { mutate: setArgusEnabled, isLoading: loadingArgusControl } =
    usePostAtrioArgusControlService()

  const { mutate: sendArgusClick } = usePostAtrioArgusInputService()

  return { setArgusEnabled, loadingArgusControl, sendArgusClick }
}

/**
 * @param offset página escolhida pelo usuário; `null` acompanha as linhas mais
 * recentes, e para isso o total é lido antes da página
 * @returns `start` é o offset efetivo da página exibida
 */
export const useServicesAtrioSyslog = (
  serialNumber: string,
  offset: number | null,
  limit: number
) => {
  const {
    data: head,
    mutate: getHead,
    isLoading: loadingHead,
  } = useGetAtrioSyslogService({
    serialNumber,
    offset: 0,
    limit: 1,
  })

  const total = head?.total ?? 0
  const start = offset ?? Math.max(total - limit, 0)

  const { data, mutate: getPage, isLoading, isValidating } =
    useGetAtrioSyslogService(
      { serialNumber, offset: start, limit },
      { enabled: !!serialNumber && !!head, keepPreviousData: true }
    )

  const { mutate: downloadSyslog, isLoading: downloadingSyslog } =
    useDownloadAtrioSyslogService()

  return {
    syslogLines: data?.data ?? [],
    syslogTotal: total,
    start,
    getSyslog: () => Promise.all([getHead(), getPage()]),
    loadingSyslog: loadingHead || isLoading,
    refreshingSyslog: isValidating,
    downloadSyslog,
    downloadingSyslog,
  }
}

export const useServicesAtrioEvents = (params: IAtrioOffsetParams) => {
  const { data, mutate: getEvents, isLoading, isValidating } =
    useGetAtrioEventsService(params, { keepPreviousData: true })

  return {
    events: data?.data ?? [],
    eventsTotal: data?.total ?? 0,
    getEvents,
    loadingEvents: isLoading,
    refreshingEvents: isValidating,
  }
}
