import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  useDeleteDebugVideo,
  useDownloadDebugVideoFile,
  useGetCondoModulockers,
  useGetDebugVideoBlob,
  useGetDebugVideos,
  useGetDebugVideoThumbnail,
  useGetDeviceBackup,
  useGetDeviceNetLogService,
  useGetDownloadLogs,
  useGetListLogs,
  useGetPostmanCredential,
  usePostDeviceDiagnostics,
  usePostDeviceRestore,
  usePostDeviceUpload,
  usePostEnableLogTags,
  usePostExecSql,
  usePostListLogTags,
  usePostMaintenanceTickets,
  usePostMaintenanceTicketsViewerService,
  usePostMessageRead,
  usePostMessageWrite,
  usePostOfflineAccess,
  usePostPowerCommand,
  usePostPowerInfo,
  usePostQrcodeAnalysis,
  usePostResetAndroid,
  usePostResetApp,
  usePostShellCommand,
  usePostSeedDeliveryOpenTokenService,
  usePostSeedDeliveryService,
  usePostSyncEncryptionKeys,
  usePostSyncResidents,
  usePostSyncUnits,
  useGetCondoUnits,
  useGetResidents,
  useGetSeedBoxesService,
  useGetSeedDeliveryStatusService,
  useGetDeviceSettings,
  usePostPowerAlarmCommandService,
  usePostPowerAlarmReadService,
  usePutDeviceSettings,
  usePostAlarmCommandService,
  usePostAlarmCommandWhatsappService,
  useGetDeviceStatus,
  useGetOpenBoxManagersService,
  usePostGetStatus,
  usePostOpenBoxConfirmService,
  usePostOpenBoxStatusService,
  usePostOpenBoxTokenService,
  usePostInspectionOpenService,
  usePostInspectionOpenWhatsappService,
  toAlarmCommandPayload,
  toInspectionOpenPayload,
  toInspectionUsers,
  useGetAgents,
  toWhatsappPhone,
  toPowerAlarmParams,
  toPowerAlarmSettingChanges
} from '@/services/condominiums'
import { useGetBackofficeUsersService } from '@/services/environment'
import type { Pagination } from '@/types/common'
import type { IGetStatusModules } from '@/pages/condominiums/control-panel/types'
import type {
  DeviceAssetFileType,
  IAlarmCommandForm,
  IAlarmCommandRecipient,
  IInspectionOpenForm,
  IInspectionOpenRecipient,
  IPowerAlarmParams
} from '../types'

/**
 * Reúne todos os serviços utilizados pelos comandos/funcionalidades e expõe
 * um `commandsLoading` agregado para exibir carregamentos globais no painel.
 */
export const useServicesCommands = () => {
  const {
    data: maintenanceTickets,
    mutate: postMaintenanceTickets,
    isLoading: maintenanceTicketsLoading
  } = usePostMaintenanceTickets()

  const {
    data: maintenanceTicketViewer,
    mutate: postMaintenanceTicketsViewer,
    isLoading: maintenanceTicketViewerLoading
  } = usePostMaintenanceTicketsViewerService()

  const { mutate: postSyncUnits, isLoading: syncUnitsLoading } =
    usePostSyncUnits()

  const { mutate: postSyncResidents, isLoading: syncResidentsLoading } =
    usePostSyncResidents()

  const { mutate: postSyncEncryptionKeys } = usePostSyncEncryptionKeys()

  const {
    data: execSqlData,
    mutate: postExecSql,
    isLoading: execSqlLoading
  } = usePostExecSql()

  const {
    data: deviceDiagnostics,
    mutate: postDeviceDiagnostics,
    isLoading: deviceDiagnosticsLoading
  } = usePostDeviceDiagnostics()

  const { mutate: postResetApp, isLoading: resetAppLoading } = usePostResetApp()

  const { mutate: postResetAndroid, isLoading: resetAndroidLoading } =
    usePostResetAndroid()

  const { mutate: getDownloadLogs, isLoading: downloadLogsLoading } =
    useGetDownloadLogs()

  const {
    data: listLogsData,
    mutate: getListLogs,
    isLoading: listLogsLoading
  } = useGetListLogs()

  const {
    data: messageRead,
    mutate: postMessageRead,
    isLoading: messageReadLoading
  } = usePostMessageRead()

  const {
    data: messageWrite,
    mutate: postMessageWrite,
    isLoading: messageWriteLoading
  } = usePostMessageWrite()

  const {
    data: powerInfo,
    mutate: postPowerInfo,
    isLoading: powerInfoLoading
  } = usePostPowerInfo()

  const {
    data: powerCommand,
    mutate: postPowerCommand,
    isLoading: powerCommandLoading
  } = usePostPowerCommand()

  const { mutate: postShellCommand } = usePostShellCommand()

  const {
    data: listLogTagsData,
    mutate: postListLogTags,
    isLoading: listLogTagsLoading
  } = usePostListLogTags()

  const {
    data: enabledTagsData,
    mutate: postEnableLogTags,
    isLoading: enableLogTagsLoading
  } = usePostEnableLogTags()

  const {
    data: deviceRestoreData,
    mutate: postDeviceRestore,
    isLoading: deviceRestoreLoading
  } = usePostDeviceRestore()

  const {
    data: deviceUploadData,
    mutate: postDeviceUpload,
    isLoading: deviceUploadLoading
  } = usePostDeviceUpload()

  const {
    data: offlineAccessData,
    mutate: postOfflineAccess,
    isLoading: offlineAccessLoading
  } = usePostOfflineAccess()

  const {
    data: postmanCredentialData,
    mutate: getPostmanCredential,
    isLoading: postmanCredentialLoading
  } = useGetPostmanCredential()

  const commandsLoading = useMemo(
    () =>
      maintenanceTicketsLoading ||
      syncUnitsLoading ||
      syncResidentsLoading ||
      execSqlLoading ||
      deviceDiagnosticsLoading ||
      resetAppLoading ||
      resetAndroidLoading ||
      downloadLogsLoading ||
      listLogsLoading ||
      messageReadLoading ||
      messageWriteLoading ||
      powerInfoLoading ||
      powerCommandLoading ||
      listLogTagsLoading ||
      enableLogTagsLoading ||
      deviceRestoreLoading ||
      deviceUploadLoading ||
      offlineAccessLoading,
    [
      maintenanceTicketsLoading,
      syncUnitsLoading,
      syncResidentsLoading,
      execSqlLoading,
      deviceDiagnosticsLoading,
      resetAppLoading,
      resetAndroidLoading,
      downloadLogsLoading,
      listLogsLoading,
      messageReadLoading,
      messageWriteLoading,
      powerInfoLoading,
      powerCommandLoading,
      listLogTagsLoading,
      enableLogTagsLoading,
      deviceRestoreLoading,
      deviceUploadLoading,
      offlineAccessLoading
    ]
  )

  return {
    commandsLoading,
    maintenanceTickets,
    postMaintenanceTickets,
    maintenanceTicketViewer,
    postMaintenanceTicketsViewer,
    maintenanceTicketViewerLoading,
    postSyncUnits,
    postSyncEncryptionKeys,
    postSyncResidents,
    execSqlData,
    postExecSql,
    deviceDiagnostics,
    postDeviceDiagnostics,
    postResetApp,
    postResetAndroid,
    getDownloadLogs,
    listLogsData,
    getListLogs,
    messageRead,
    postMessageRead,
    messageWrite,
    postMessageWrite,
    powerInfo,
    postPowerInfo,
    powerCommand,
    postPowerCommand,
    postShellCommand,
    listLogTagsData,
    postListLogTags,
    enabledTagsData,
    postEnableLogTags,
    deviceRestoreData,
    postDeviceRestore,
    deviceUploadData,
    postDeviceUpload,
    offlineAccessData,
    postOfflineAccess,
    postmanCredential: postmanCredentialData,
    getPostmanCredential,
    postmanCredentialLoading
  }
}

export const useServicesGetDeviceNetLog = (
  serialNumber: string,
  params: Pagination
) => {
  const {
    data: { data: deviceNetLog, info: deviceNetLogInfo } = {},
    mutate: getDeviceNetLog,
    isLoading,
    isValidating
  } = useGetDeviceNetLogService(serialNumber, params)

  return {
    deviceNetLog,
    deviceNetLogInfo,
    getDeviceNetLog,
    loadingDeviceNetLog: isLoading,
    refreshingDeviceNetLog: isValidating
  }
}

/** Lista os modulockers (dispositivos) do condomínio para o seletor. */
export const useGetDevicesServices = () => {
  const { data: { data: devicesList } = {}, isLoading: devicesLoading } =
    useGetCondoModulockers({
      limit: 9999,
      offset: 0,
      'order[asc]': 'serialNumber'
    })

  return { devicesList, devicesLoading }
}

/** Lista de backups armazenados de um dispositivo (para restauração). */
export const useGetDeviceUploadListService = ({
  serialNumber,
  type
}: {
  serialNumber: string
  type: DeviceAssetFileType
}) => {
  const {
    data: deviceUploadList,
    isLoading,
    mutate: getDeviceUploadList,
    isValidating
  } = useGetDeviceBackup({ serialNumber, type })

  return {
    deviceUploadList,
    getDeviceUploadList,
    loadingDeviceUploadList: isLoading,
    refreshingDeviceUploadList: isValidating
  }
}

/**
 * Análise de QR Code: capturas de debug do dispositivo, o comando que liga/
 * desliga a gravação e as ações de cada captura (reproduzir, baixar, excluir).
 */
export const useQrcodeAnalysisService = (serialNumber: string) => {
  const {
    data: videosData,
    mutate: refreshVideos,
    isLoading,
    isValidating
  } = useGetDebugVideos(serialNumber)

  const { mutate: postQrcodeAnalysis, isLoading: startLoading } =
    usePostQrcodeAnalysis()

  const { mutate: getVideoBlob } = useGetDebugVideoBlob()
  const { mutate: getVideoThumbnail } = useGetDebugVideoThumbnail()
  const { mutate: downloadVideoFile } = useDownloadDebugVideoFile()

  const { mutate: deleteVideo, isLoading: deleteLoading } =
    useDeleteDebugVideo()

  const videos = useMemo(() => videosData?.data ?? [], [videosData])

  return {
    videos,
    refreshVideos,
    postQrcodeAnalysis,
    getVideoBlob,
    getVideoThumbnail,
    downloadVideoFile,
    deleteVideo,
    loadingVideos: isLoading,
    refreshingVideos: isValidating || startLoading || deleteLoading
  }
}

export const useServicesSeedDelivery = (
  serialNumber: string,
  condoId: string,
  unitId: string
) => {
  const {
    data: boxesData,
    mutate: refreshBoxes,
    isLoading: boxesLoading,
    isValidating: boxesValidating
  } = useGetSeedBoxesService(serialNumber)

  const { data: unitsData, isLoading: unitsLoading } = useGetCondoUnits(condoId)

  const { data: residentsData, isLoading: residentsLoading } = useGetResidents(
    { limit: 500, offset: 0, ...(unitId ? { 'unit[eq]': unitId } : {}) },
    { enabled: !!condoId && !!unitId },
    condoId
  )

  const { mutate: getOpenToken, isLoading: tokenLoading } =
    usePostSeedDeliveryOpenTokenService()

  const { mutate: postSeedDelivery, isLoading: seedingLoading } =
    usePostSeedDeliveryService()

  const { mutate: getDeliveryStatus } = useGetSeedDeliveryStatusService()

  const boxes = useMemo(() => boxesData?.boxes ?? [], [boxesData])
  const units = useMemo(() => unitsData?.units ?? [], [unitsData])
  const residents = useMemo(() => residentsData?.data ?? [], [residentsData])

  return {
    boxes,
    units,
    residents,
    refreshBoxes,
    getOpenToken,
    postSeedDelivery,
    getDeliveryStatus,
    loadingBoxes: boxesLoading,
    refreshingBoxes: boxesValidating,
    loadingUnits: unitsLoading,
    loadingResidents: residentsLoading,
    loadingToken: tokenLoading,
    seeding: seedingLoading
  }
}

export const useServicesPowerAlarm = (serialNumber: string) => {
  const { mutate: readPowerAlarm, isLoading: readingAlarm } =
    usePostPowerAlarmReadService()

  const { mutate: sendPowerAlarmCommand, isLoading: sendingAlarmCommand } =
    usePostPowerAlarmCommandService()

  const {
    data: settingsData,
    mutate: refreshAlarmParams,
    isLoading: loadingAlarmParams,
    isValidating: refreshingAlarmParams
  } = useGetDeviceSettings(serialNumber)

  const { mutate: putDeviceSettings, isLoading: savingAlarmParams } =
    usePutDeviceSettings()

  const alarmParams = useMemo(
    () => toPowerAlarmParams(settingsData?.settings),
    [settingsData]
  )

  const saveAlarmParams = async (params: IPowerAlarmParams) => {
    const changed = toPowerAlarmSettingChanges(settingsData?.settings, params)

    if (changed.length) {
      await putDeviceSettings({ serialNumber, settings: changed })
      await refreshAlarmParams()
    }

    return changed.length
  }

  return {
    readPowerAlarm,
    sendPowerAlarmCommand,
    alarmParams,
    saveAlarmParams,
    refreshAlarmParams,
    readingAlarm,
    sendingAlarmCommand,
    loadingAlarmParams,
    refreshingAlarmParams,
    savingAlarmParams
  }
}

export const useServicesAlarmCommand = (serialNumber: string) => {
  const {
    data: alarmCommand,
    mutate: postAlarmCommand,
    isLoading: generatingAlarmCommand
  } = usePostAlarmCommandService()

  const {
    mutate: postAlarmCommandWhatsapp,
    isLoading: sendingAlarmCommandWhatsapp
  } = usePostAlarmCommandWhatsappService()

  const generateAlarmCommand = (values: IAlarmCommandForm) =>
    postAlarmCommand(toAlarmCommandPayload(serialNumber, values))

  const sendAlarmCommandWhatsapp = (
    values: IAlarmCommandForm,
    recipient: IAlarmCommandRecipient
  ) =>
    postAlarmCommandWhatsapp({
      ...toAlarmCommandPayload(serialNumber, values),
      ...recipient
    })

  return {
    alarmCommand,
    generateAlarmCommand,
    generatingAlarmCommand,
    sendAlarmCommandWhatsapp,
    sendingAlarmCommandWhatsapp
  }
}

/**
 * @param condoId condomínio do equipamento; sem ele só o backoffice é listado
 * @param open só busca usuários e boxes com o modal aberto
 * @param boxesSelectable lê os boxes do equipamento só quando o modal os
 *   escolhe; com os boxes já escolhidos fora dele não há leitura
 */
export const useServicesInspectionOpen = (
  serialNumber: string,
  condoId: string | undefined,
  open: boolean,
  boxesSelectable: boolean
) => {
  const {
    mutate: postInspectionOpen,
    isLoading: generatingInspectionOpen
  } = usePostInspectionOpenService()

  const {
    mutate: postInspectionOpenWhatsapp,
    isLoading: sendingInspectionOpenWhatsapp
  } = usePostInspectionOpenWhatsappService()

  const { data: usersData, isLoading: loadingBackoffice } =
    useGetBackofficeUsersService({ enabled: open })

  const { data: managersData, isLoading: loadingManagers } = useGetAgents(
    { limit: 1000, offset: 0 },
    { enabled: open && !!condoId },
    condoId
  )

  const { mutate: publishRead } = usePostGetStatus()
  const { mutate: getDeviceStatus } = useGetDeviceStatus()

  const [modules, setModules] = useState<IGetStatusModules[]>([])
  const [loadingModules, setLoadingModules] = useState(false)
  const requestId = useRef(0)

  const readModules = open && boxesSelectable

  useEffect(() => {
    if (!readModules) return

    const current = ++requestId.current

    setLoadingModules(true)

    Promise.all([
      publishRead({ serialNumber }).catch(() => undefined),
      getDeviceStatus(serialNumber).catch(() => undefined)
    ])
      .then(([procedure, queued]) => {
        if (current !== requestId.current) return

        setModules(
          procedure?.response?.boxes?.modules ??
            queued?.status?.payload?.boxes?.modules ??
            []
        )
      })
      .finally(() => {
        if (current === requestId.current) setLoadingModules(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber, readModules])

  const users = useMemo(
    () => toInspectionUsers(usersData?.data ?? [], managersData?.data ?? []),
    [usersData, managersData]
  )

  const generateInspectionOpen = (values: IInspectionOpenForm, tags: number[]) =>
    postInspectionOpen(toInspectionOpenPayload(serialNumber, values, tags))

  const sendInspectionOpenWhatsapp = (
    values: IInspectionOpenForm,
    tags: number[],
    { name, phone }: IInspectionOpenRecipient
  ) =>
    postInspectionOpenWhatsapp({
      ...toInspectionOpenPayload(serialNumber, values, tags),
      name,
      phone: toWhatsappPhone(phone)
    })

  return {
    users,
    modules,
    generateInspectionOpen,
    sendInspectionOpenWhatsapp,
    loadingUsers: loadingBackoffice || loadingManagers,
    loadingModules,
    generatingInspectionOpen,
    sendingInspectionOpenWhatsapp
  }
}

/**
 * @returns os módulos com a ocupação de cada box; a leitura MQTT é a fonte
 * preferida e o `/queue-status` só entra quando o dispositivo não responde,
 * como no painel de controle
 */
export const useServicesOpenBox = (serialNumber: string) => {
  const { mutate: publishRead } = usePostGetStatus()
  const { mutate: getDeviceStatus } = useGetDeviceStatus()

  const { data: managersData, isLoading: managersLoading } =
    useGetOpenBoxManagersService()

  const { mutate: requestOpenBoxToken, isLoading: requestingToken } =
    usePostOpenBoxTokenService()

  const { mutate: confirmOpenBoxToken, isLoading: confirmingToken } =
    usePostOpenBoxConfirmService()

  const { mutate: getOpenBoxStatus } = usePostOpenBoxStatusService()

  const [modules, setModules] = useState<IGetStatusModules[]>([])
  const [loadingModules, setLoadingModules] = useState(false)
  const requestId = useRef(0)

  const refreshModules = useCallback(() => {
    const current = ++requestId.current

    setLoadingModules(true)

    Promise.all([
      publishRead({ serialNumber }).catch(() => undefined),
      getDeviceStatus(serialNumber).catch(() => undefined)
    ])
      .then(([procedure, queued]) => {
        if (current !== requestId.current) return

        setModules(
          procedure?.response?.boxes?.modules ??
            queued?.status?.payload?.boxes?.modules ??
            []
        )
      })
      .finally(() => {
        if (current === requestId.current) setLoadingModules(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  useEffect(() => {
    refreshModules()
  }, [refreshModules])

  const managers = useMemo(() => managersData ?? [], [managersData])

  return {
    modules,
    refreshModules,
    managers,
    requestOpenBoxToken,
    confirmOpenBoxToken,
    getOpenBoxStatus,
    loadingModules,
    loadingManagers: managersLoading,
    requestingToken,
    confirmingToken
  }
}
