/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetMlConnState,
  useGetDraftSettings,
  usePostLegacyDraftSettings,
  usePostNetAdaptStat,
  usePostResetApp,
  usePostStatusBySerialNumber,
  usePostNormalizeBox,
  useGetNetAdaptStat,
  usePostExecSQL,
  usePostCopyTable,
  useGetDbList,
  usePostCloneStart,
  usePostCloneFinish,
  usePostMenuNetwork,
  usePostMenuSystem,
  usePostMenuModulocker,
  usePostRecoveryPin,
  usePutSimCard,
  usePostResetSimCard,
  useGetConnectionLogLegacy,
  usePostResetAndroid,
  usePostListTransactions,
  usePostReleaseTransactions,
  usePostApkUpdate,
  useGetApkListing,
  useDeleteForceDesconnection,
  useDeleteRabbitUser,
  usePostRabbitUser,
  usePostRestoreBoxes,
  usePostSyncMlDescription,
  usePostLegacyLogsFinish,
  usePostLegacyLogs,
  usePostLegacyDownloadLogs,
  usePostLegacyShell,
  usePostTechnicalQrCode,
  usePostInspectionOpen,
  usePostInspectionOpenWhatsapp,
  useGetConnStatus,
  useArgusClickService,
  useArgusControlService,
  useGetArgusFrameService,
} from '@/services/legacy'

const ARGUS_FRAME_INTERVAL_MS = 1000

export const useServicesCommandCenter = () => {
  const { mutate: postDraftSettings, isLoading: loadingPostDraftSettings } =
    usePostLegacyDraftSettings()

  const { mutate: postResetApp, isLoading: loadingResetApp } = usePostResetApp()

  const {
    mutate: postStatusBySerialNumber,
    isLoading: loadingStatusBySerialNumber,
  } = usePostStatusBySerialNumber()

  const {
    data: normalizeBox,
    mutate: postNormalizeBox,
    isLoading: loadingNormalizeBox,
  } = usePostNormalizeBox()

  const { mutate: postNetAdaptStat, isLoading: loadingNetAdaptStat } =
    usePostNetAdaptStat()

  const {
    data: netAdaptStat,
    mutate: getNetAdaptStat,
    isLoading: loadingGetNetAdaptStat,
  } = useGetNetAdaptStat()

  const {
    data: execSQLResponse,
    mutate: postExecSQL,
    isLoading: loadingPostExecSQL,
  } = usePostExecSQL()

  const { mutate: postCopyTable, isLoading: loadingPostCopyTable } =
    usePostCopyTable()

  const { mutate: postCloneStart } = usePostCloneStart()

  const { mutate: postCloneFinish } = usePostCloneFinish()

  const { mutate: postMenuNetwork } = usePostMenuNetwork()

  const { mutate: postMenuSystem } = usePostMenuSystem()

  const { mutate: postMenuModulocker } = usePostMenuModulocker()

  const { data: recoveryPin, mutate: postRecoveryPin } = usePostRecoveryPin()

  const { mutate: putSimCard } = usePutSimCard()

  const { mutate: postResetSimCard } = usePostResetSimCard()

  const { mutate: postResetAndroid } = usePostResetAndroid()

  const {
    data: listTransactions,
    mutate: postListTransactions,
    isLoading: loadingListTransactions,
  } = usePostListTransactions()

  const {
    data: releaseTransactions,
    mutate: postReleaseTransactions,
    isLoading: loadingReleaseTransactions,
  } = usePostReleaseTransactions()

  const {
    data: { data: apkList } = { data: [] },
    mutate: getApkList,
    isLoading: loadingGetApkList,
  } = useGetApkListing()

  const { mutate: postApkUpdate } = usePostApkUpdate()

  const { mutate: deleteForceDesconnection } = useDeleteForceDesconnection()

  const { mutate: deleteRabbitUser } = useDeleteRabbitUser()

  const { mutate: postRabbitUser } = usePostRabbitUser()

  const { mutate: postRestoreBoxes } = usePostRestoreBoxes()

  const { mutate: postSyncMlDescription } = usePostSyncMlDescription()

  const { mutate: postLegacyLogs } = usePostLegacyLogs()

  const { mutate: postLegacyDownloadLogs } = usePostLegacyDownloadLogs()

  const { mutate: postLegacyLogsFinish } = usePostLegacyLogsFinish()

  const { mutate: postLegacyShell } = usePostLegacyShell()

  const {
    data: technicalTicket,
    mutate: postTechnicalQrCode,
    isLoading: loadingTechnicalQrCode,
  } = usePostTechnicalQrCode()

  const { mutate: postInspectionOpen, isLoading: loadingInspectionOpen } =
    usePostInspectionOpen()

  const {
    mutate: postInspectionOpenWhatsapp,
    isLoading: loadingInspectionOpenWhatsapp,
  } = usePostInspectionOpenWhatsapp()

  return {
    postDraftSettings,
    loadingPostDraftSettings,
    postResetApp,
    loadingResetApp,
    postStatusBySerialNumber,
    loadingStatusBySerialNumber,
    normalizeBox,
    postNormalizeBox,
    loadingNormalizeBox,
    postNetAdaptStat,
    loadingNetAdaptStat,
    netAdaptStat,
    getNetAdaptStat,
    loadingGetNetAdaptStat,
    execSQLResponse,
    postExecSQL,
    loadingPostExecSQL,
    postCopyTable,
    loadingPostCopyTable,
    postCloneStart,
    postCloneFinish,
    postMenuNetwork,
    postMenuSystem,
    postMenuModulocker,
    recoveryPin,
    postRecoveryPin,
    putSimCard,
    postResetSimCard,
    postResetAndroid,
    listTransactions,
    postListTransactions,
    loadingListTransactions,
    releaseTransactions,
    postReleaseTransactions,
    loadingReleaseTransactions,
    postApkUpdate,
    apkList,
    getApkList,
    loadingGetApkList,
    deleteForceDesconnection,
    deleteRabbitUser,
    postRabbitUser,
    postRestoreBoxes,
    postSyncMlDescription,
    postLegacyLogs,
    postLegacyDownloadLogs,
    postLegacyLogsFinish,
    postLegacyShell,
    technicalTicket,
    postTechnicalQrCode,
    loadingTechnicalQrCode,
    postInspectionOpen,
    loadingInspectionOpen,
    postInspectionOpenWhatsapp,
    loadingInspectionOpenWhatsapp,
  }
}

export const useServicesGetConnStatus = (serialNumber: string) => {
  const {
    data: connStatus,
    mutate: getConnStatus,
    isLoading,
    isValidating,
  } = useGetConnStatus(serialNumber)

  return {
    connStatus,
    getConnStatus,
    loadingConnStatus: isLoading || isValidating,
  }
}

export const useServicesGetConnState = (serialNumber: string) => {
  const {
    data: { isConnected: connState } = {} as any,
    isLoading: loadingConnState,
  } = useGetMlConnState(serialNumber)

  return { connState, loadingConnState }
}

export const useServicesGetDraftSettings = (serialNumber: string) => {
  const {
    data: draftSettings,
    isLoading,
    mutate: getDraftSettings,
    isValidating,
  } = useGetDraftSettings(serialNumber)

  return {
    draftSettings,
    loadingDraftSettings: isLoading || isValidating,
    getDraftSettings,
  }
}

export const useServicesGetListDb = (serialNumber: string) => {
  const {
    data: dbList,
    mutate: getDbList,
    isLoading,
    isValidating,
  } = useGetDbList(serialNumber)

  return { dbList, getDbList, loadingDbList: isLoading || isValidating }
}

export const useServicesGetConnLogs = (mlid: string) => {
  const {
    data,
    mutate: getConnLogs,
    isLoading,
    isValidating,
  } = useGetConnectionLogLegacy(Number(mlid))

  return {
    connLogs: data?.data,
    getConnLogs,
    loadingConnLogs: isLoading || isValidating,
  }
}

/**
 * @param serialNumber serial do modulocker legado
 * @param active enquanto ligado, refaz o polling do último quadro (~1 fps, casado com o throttle do device)
 * @returns o quadro atual já como data-URL pronta para o `<img>`
 */
export const useServicesArgusStream = (
  serialNumber: string,
  active: boolean
) => {
  const { data: { frame } = { frame: null }, isLoading } =
    useGetArgusFrameService(serialNumber, {
      enabled: active && !!serialNumber,
      refreshInterval: ARGUS_FRAME_INTERVAL_MS,
      revalidateOnFocus: false,
      revalidateOnReconnect: false
    })

  const frameDataUrl = frame
    ? `data:image/${frame.format};base64,${frame.image}`
    : null

  return { frame, frameDataUrl, loadingFrame: isLoading }
}

export const useServicesRemotePanel = () => {
  const { mutate: setArgusEnabled, isLoading: loadingArgusControl } =
    useArgusControlService()

  const { mutate: sendArgusClick } = useArgusClickService()

  return { setArgusEnabled, loadingArgusControl, sendArgusClick }
}
