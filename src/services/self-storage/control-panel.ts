import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type {
  IActionIntervals,
  IApk,
  IApkResponse,
  IAtrioAndroidSettingsPayload,
  IAtrioEventsResponse,
  IAtrioNetworkAdapters,
  IAtrioOffsetParams,
  IAtrioRequest,
  IAtrioScheduledReset,
  IAtrioScheduledResetPayload,
  IAtrioShellPayload,
  IAtrioShellResult,
  IAtrioSyslogResponse,
  IDeviceCachedStatus,
  IDeviceSettings,
  IDeviceSettingsPayload,
  IDownloadDbItem,
  IDownloadDbPayload,
  IExecSQL,
  IGvBoxesAction,
  IGvBoxesActionResponse,
  IGvSqlGrid,
  IGvTransactionsAction,
  IHistoryResponse,
  ISerialNumber,
  ISetTimeout,
  ITimeout,
  IUploadDb,
} from '@/pages/self-storage/control-panel/types'
import type { CustomSWRConfiguration, PaginationInfo } from '@/types/common'
import type { IGetSet, IModulockerResponse } from '@/pages/self-storage/types'

export const useGetGvModulockersList = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { mutate, data, ...rest } = useMutate(
    `/gv/modulocker/set/${accountType}`,
    'GET'
  )

  const getModulockersList = async () =>
    await mutate({
      url: `/gv/modulocker/set/${accountType}?order[asc]=serialNumber`,
    })

  return {
    mutate: getModulockersList,
    data: data as { data: IModulockerResponse[]; info: PaginationInfo },
    ...rest,
  }
}

export const useGetGvModulockerOptionsService = (
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/gv/modulocker/set/${accountType}`,
      params: { 'order[asc]': 'serialNumber' },
    },
    undefined,
    { enabled: !!accountType, ...options }
  )

  return {
    data: data as { data: IModulockerResponse[]; info: PaginationInfo },
    ...rest,
  }
}

export const useGetAtrioCachedStatusService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/atrio-cached-status',
      method: 'POST',
      data: { serialNumber } as ISerialNumber,
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IDeviceCachedStatus | undefined, ...rest }
}

export const useGetAtrioCachedIntervalsService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/atrio-cached-status/intervals/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IActionIntervals | undefined, ...rest }
}

/**
 * @param dateTime instante escolhido entre os `intervals`; sem ele não há busca
 */
export const useGetAtrioCachedHistoryService = (
  serialNumber?: string,
  dateTime?: string | null,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/atrio-cached-status/history/${serialNumber}/${dateTime}/1` },
    undefined,
    { enabled: !!serialNumber && !!dateTime, ...options }
  )

  return { data: data as IHistoryResponse | undefined, ...rest }
}

export const usePostAtrioResetAppService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/reset-app', 'POST')

  const postResetApp = async (serialNumber: string) =>
    await mutate({ data: { serialNumber } as ISerialNumber })

  return { mutate: postResetApp, ...rest }
}

export const useGetAtrioDeviceSettingsService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/atrio/actions/read-device-settings',
      method: 'POST',
      data: { serialNumber } as ISerialNumber,
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as { data: IDeviceSettings } | undefined, ...rest }
}

export const usePostAtrioDeviceSettingsService = () => {
  const { mutate, ...rest } = useMutate(
    '/atrio/actions/write-device-settings',
    'POST'
  )

  const postDeviceSettings = async (payload: IDeviceSettingsPayload) =>
    await mutate({ data: payload })

  return { mutate: postDeviceSettings, ...rest }
}

export const usePostAtrioResetAndroidService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/reset-android', 'POST')

  const postResetAndroid = async (serialNumber: string) =>
    await mutate({ data: { serialNumber } as ISerialNumber })

  return { mutate: postResetAndroid, ...rest }
}

export const usePostAtrioExecuteSqlService = () => {
  const { mutate, data, ...rest } = useMutate(
    '/atrio/actions/execute-sql',
    'POST'
  )

  const postExecuteSql = async (payload: IExecSQL) =>
    (await mutate({ data: payload })) as { data: IGvSqlGrid }

  return {
    mutate: postExecuteSql,
    data: data as { data: IGvSqlGrid } | undefined,
    ...rest,
  }
}

export const useGetAtrioPagesTimeoutService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/atrio/actions/get-pages-timeout',
      method: 'POST',
      data: { serialNumber } as ISerialNumber,
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as { data: ITimeout } | undefined, ...rest }
}

/**
 * @returns a resposta do device; `result: 'Exception'` é falha mesmo com HTTP 200
 */
export const usePostAtrioPagesTimeoutService = () => {
  const { mutate, ...rest } = useMutate(
    '/atrio/actions/set-pages-timeout',
    'POST'
  )

  const postPagesTimeout = async (payload: ISetTimeout) =>
    (await mutate({ data: payload })) as { result?: string } | undefined

  return { mutate: postPagesTimeout, ...rest }
}

export const usePostAtrioUploadDbService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/upload-db', 'POST')

  const postUploadDb = async (payload: IUploadDb) =>
    await mutate({ data: payload })

  return { mutate: postUploadDb, ...rest }
}

export const useGetDeviceDatabasesService = (
  mlId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/device/database/${mlId}` },
    undefined,
    { enabled: !!mlId, ...options }
  )

  return { data: data as IDownloadDbItem[] | undefined, ...rest }
}

export const usePostAtrioDownloadDbService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/download-db', 'POST')

  const postDownloadDb = async (payload: IDownloadDbPayload) =>
    await mutate({ data: payload })

  return { mutate: postDownloadDb, ...rest }
}

export const useGetSelfStorageApksService = (
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/apkupload/${accountType}`,
      params: { 'deviceType[eq]': 'selfStorage', 'order[desc]': 'idx' },
    },
    undefined,
    { enabled: !!accountType, ...options }
  )

  return {
    data: data as { data: IApkResponse[]; info: PaginationInfo } | undefined,
    ...rest,
  }
}

export const usePostAtrioUpdateApkService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/updateapk', 'POST')

  const postUpdateApk = async (payload: IApk) => await mutate({ data: payload })

  return { mutate: postUpdateApk, ...rest }
}

export const useGetGvSetBySerialService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/mltemplate/set/${accountType}?serialNumber[eq]=${serialNumber}`
    },
    undefined,
    { enabled: Boolean(serialNumber), ...options }
  )

  return { data: data as { data: IGetSet[] }, ...rest }
}

export const usePostLockBoxesService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/lock-boxes', 'POST')

  const postLockBoxes = async (payload: IGvBoxesAction) =>
    (await mutate({ data: payload })) as IGvBoxesActionResponse

  return { mutate: postLockBoxes, ...rest }
}

export const usePostUnlockBoxesService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/unlock-boxes', 'POST')

  const postUnlockBoxes = async (payload: IGvBoxesAction) =>
    (await mutate({ data: payload })) as IGvBoxesActionResponse

  return { mutate: postUnlockBoxes, ...rest }
}

export const usePostCancelTransactionsService = () => {
  const { mutate, ...rest } = useMutate(
    '/atrio/actions/cancel-transactions',
    'POST'
  )

  const postCancelTransactions = async (payload: IGvTransactionsAction) =>
    (await mutate({ data: payload })) as IGvBoxesActionResponse

  return { mutate: postCancelTransactions, ...rest }
}

export const usePostRestoreTamperedRentService = () => {
  const { mutate, ...rest } = useMutate(
    '/atrio/actions/restore-tampered-rent',
    'POST'
  )

  const postRestoreTamperedRent = async (payload: IGvTransactionsAction) =>
    (await mutate({ data: payload })) as IGvBoxesActionResponse

  return { mutate: postRestoreTamperedRent, ...rest }
}

export const useGetAtrioRequestService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/requests', 'GET')

  const getAtrioRequest = async (id: string) =>
    (await mutate({ url: `/atrio/actions/requests/${id}` })) as IAtrioRequest

  return { mutate: getAtrioRequest, ...rest }
}

export const usePostAtrioShellService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/shell', 'POST')

  const postShell = async (payload: IAtrioShellPayload) =>
    (await mutate({ data: payload })) as IAtrioRequest<IAtrioShellResult>

  return { mutate: postShell, ...rest }
}

export const usePostAtrioScheduledResetService = () => {
  const { mutate, ...rest } = useMutate(
    '/atrio/actions/scheduled-reset',
    'POST'
  )

  /**
   * @param payload só com `serialNumber` o pedido apenas lê a configuração em vigor
   */
  const postScheduledReset = async (payload: IAtrioScheduledResetPayload) =>
    (await mutate({ data: payload })) as IAtrioRequest<IAtrioScheduledReset>

  return { mutate: postScheduledReset, ...rest }
}

export const usePostAtrioReadNetworkAdaptersService = () => {
  const { mutate, ...rest } = useMutate(
    '/atrio/actions/read-network-adapters',
    'POST'
  )

  const postReadNetworkAdapters = async (serialNumber: string) =>
    (await mutate({
      data: { serialNumber } as ISerialNumber
    })) as IAtrioRequest<IAtrioNetworkAdapters>

  return { mutate: postReadNetworkAdapters, ...rest }
}

export const usePostAtrioOpenAndroidSettingsService = () => {
  const { mutate, ...rest } = useMutate(
    '/atrio/actions/open-android-settings',
    'POST'
  )

  const postOpenAndroidSettings = async (
    payload: IAtrioAndroidSettingsPayload
  ) => (await mutate({ data: payload })) as IAtrioRequest

  return { mutate: postOpenAndroidSettings, ...rest }
}

/**
 * @param offset posição na ordem cronológica: 0 é a linha mais antiga
 */
export const useGetAtrioSyslogService = (
  { serialNumber, offset, limit }: IAtrioOffsetParams,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/atrio/syslog/${serialNumber}`, params: { offset, limit } },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IAtrioSyslogResponse, ...rest }
}

export const useDownloadAtrioSyslogService = () => {
  const { mutate, ...rest } = useMutate('/atrio/syslog', 'GET')

  const downloadSyslog = async (serialNumber: string) => {
    const response = await mutate({
      url: `/atrio/syslog/${serialNumber}/download`,
      responseType: 'blob'
    })

    const url = URL.createObjectURL(
      new Blob([response], { type: 'text/plain;charset=utf-8' })
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `syslog-${serialNumber}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return { mutate: downloadSyslog, ...rest }
}

/**
 * @returns os eventos do mais recente para o mais antigo
 */
export const useGetAtrioEventsService = (
  { serialNumber, offset, limit }: IAtrioOffsetParams,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/atrio/events/${serialNumber}`, params: { offset, limit } },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IAtrioEventsResponse, ...rest }
}
