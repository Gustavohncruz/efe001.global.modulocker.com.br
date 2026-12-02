import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'
import type {
  INewAgentResponse,
  ITransactionsResponse
} from '@/pages/condominiums/types'
import type { IBackofficeUser } from '@/pages/environment/types/notifications'
import { fixNameCase } from '@/utils'
import type {
  DeviceAssetFile,
  DeviceAssetFileType,
  IArgusFrameResponse,
  IWatchStartResponse,
  ICommandReadMessage,
  ICommandsPowerCommand,
  ICommandsPowerInfo,
  ICommandsShellCommand,
  ICommandWriteMessage,
  ICorreiosCredentialResponse,
  IDebugVideo,
  IDevicePowerCommand,
  IDevicePowerInfo,
  IDeviceRestorePayload,
  IDeviceRestoreResponse,
  IDeviceShellCommand,
  IDeviceSyslogResponse,
  IDeviceUploadPayload,
  IDeviceWriteMessage,
  IEnabledTagsResponse,
  IEnableLogTagPayload,
  IExecSqlCommand,
  IExecSqlResponse,
  IListLogTags,
  IListProcedureResponse,
  IMaintenanceTicketsPayload,
  IMaintenanceTicketViewerResponse,
  INetworkDiagnosticsResponse,
  INetworkLogResponse,
  IOfflineAccessPayload,
  IOfflineAccessResponse,
  IProcedureCommand,
  IQrcodeAnalysisPayload,
  ISeedBoxesResponse,
  ISeedDeliveryOpenToken,
  ISeedDeliveryPayload,
  ISeedDeliveryResponse,
  ISerialNumberPayload,
  IVideoCamerasRead,
  IVideoCamerasWrite,
  IVideoCamerasWritePayload,
  IPowerAlarmCommandPayload,
  IPowerAlarmResponse,
  IAlarmCommandForm,
  IAlarmCommandPayload,
  IAlarmCommandResponse,
  IAlarmCommandWhatsappPayload,
  IAlarmCommandWhatsappResponse,
  IInspectionOpenForm,
  IInspectionUser,
  IInspectionOpenPayload,
  IInspectionOpenResponse,
  IInspectionOpenWhatsappPayload,
  IInspectionOpenWhatsappResponse,
  IOpenBoxConfirmPayload,
  IOpenBoxConfirmResponse,
  IOpenBoxManager,
  IOpenBoxStatusResponse,
  IOpenBoxTokenPayload,
  IOpenBoxTokenResponse
} from '@/pages/condominiums/commands/types'

export const usePostProcedureList = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/list-procedures', 'POST')

  const postProcedureList = async (serialNumber: string) => {
    await mutate({ data: { serialNumber } })
  }

  return { data: data as IListProcedureResponse, mutate: postProcedureList, ...rest }
}

export const usePostProcedure = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/procedure', 'POST')

  const postProcedure = async (data: IProcedureCommand) => {
    await mutate({ data })
  }

  return { data, mutate: postProcedure, ...rest }
}

export const useGetDeviceNetLogService = (
  serialNumber: string,
  params: Pagination,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/network-log/${serialNumber}`,
      params
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  const response = data as INetworkLogResponse | undefined

  return {
    data: response && {
      data: response.data,
      info: {
        offset: response.offset,
        limit: response.limit,
        size: response.data.length,
        total: response.dataSize
      } satisfies PaginationInfo
    },
    ...rest
  }
}

export const usePostDeviceDiagnostics = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/network-diagnostics', 'POST')

  const postDeviceDiagnostics = async (serialNumber: string) => {
    const enabled = [
      'KEEPALIVE',
      'DATABASE',
      'DRAFT_SETTINGS',
      'TAG_DEVICE_MANAGER',
      'ATRIO_MQTT',
      'DEV_PROC'
    ]
    await mutate({ data: { serialNumber, enabled } })
  }

  return {
    data: data as INetworkDiagnosticsResponse,
    mutate: postDeviceDiagnostics,
    ...rest
  }
}

export const usePostMaintenanceTickets = () => {
  const { data, mutate, ...rest } = useMutate('/maintenance-tickets', 'POST')

  const postMaintenanceTickets = async (data: IMaintenanceTicketsPayload) => {
    await mutate({ data })
  }

  return { data, mutate: postMaintenanceTickets, ...rest }
}

export const usePostMaintenanceTicketsViewerService = () => {
  const { data, mutate, ...rest } = useMutate(
    '/maintenance-tickets/viewer',
    'POST'
  )

  const postMaintenanceTicketsViewer = async (data: ISerialNumberPayload) => {
    await mutate({ data })
  }

  return {
    data: data as IMaintenanceTicketViewerResponse,
    mutate: postMaintenanceTicketsViewer,
    ...rest
  }
}

export const useGetPostmanCredential = () => {
  const { data, mutate, ...rest } = useMutate('/correios/credential', 'GET')

  const getPostmanCredential = async (date?: string) => {
    await mutate({ params: date ? { date } : undefined })
  }

  return {
    data: data as ICorreiosCredentialResponse,
    mutate: getPostmanCredential,
    ...rest
  }
}

export const usePostExecSql = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/exec-sql', 'POST')

  const postExecSql = async (data: IExecSqlCommand) => {
    await mutate({ data })
  }

  return { data: data as IExecSqlResponse, mutate: postExecSql, ...rest }
}

export const usePostSyncUnits = () => {
  const { mutate, ...rest } = useMutate('/unit-kind-values/sync-device', 'POST')

  const postSyncUnits = async (condoId: string) => {
    await mutate({ url: `/unit-kind-values/sync-device/${condoId}` })
  }

  return { mutate: postSyncUnits, ...rest }
}

/**
 * Fallback das chaves de criptografia: `deployed` quando o device já as tem,
 * `requested` quando a busca foi enfileirada (o fim chega no sininho).
 */
export const usePostSyncEncryptionKeys = () => {
  const { mutate, ...rest } = useMutate(
    '/device-settings/encryption-keys/sync',
    'POST'
  )

  const postSyncEncryptionKeys = async (serialNumber: string) =>
    (await mutate({
      url: `/device-settings/${serialNumber}/encryption-keys/sync`,
      data: {}
    })) as { status: 'deployed' | 'requested' }

  return { mutate: postSyncEncryptionKeys, ...rest }
}

export const usePostSyncResidents = () => {
  const { mutate, ...rest } = useMutate('/residents/sync-device', 'POST')

  const postSyncResidents = async (condoId: string) => {
    await mutate({ url: `/residents/sync-device/${condoId}` })
  }

  return { mutate: postSyncResidents, ...rest }
}

export const usePostResetApp = () => {
  const { mutate, ...rest } = useMutate('/mqtt/autoreset/app', 'POST')

  const postResetApp = async (data: ISerialNumberPayload) => {
    await mutate({ data })
  }

  return { mutate: postResetApp, ...rest }
}

export const usePostResetAndroid = () => {
  const { mutate, ...rest } = useMutate('/mqtt/autoreset/android', 'POST')

  const postResetAndroid = async (data: ISerialNumberPayload) => {
    await mutate({ data })
  }

  return { mutate: postResetAndroid, ...rest }
}

export const useGetListLogs = () => {
  const { data, mutate, ...rest } = useMutate('/device-syslog', 'GET')

  const getListLogs = async (payload: ISerialNumberPayload) => {
    await mutate({ url: `/device-syslog/${payload.serialNumber}` })
  }

  return { data: data as IDeviceSyslogResponse, mutate: getListLogs, ...rest }
}

export const useGetDownloadLogs = () => {
  const { mutate, ...rest } = useMutate('/device-syslog', 'GET')

  const getDownloadLogs = async (data: ISerialNumberPayload) => {
    const response = await mutate({
      url: `/device-syslog/${data.serialNumber}/download`,
      responseType: 'blob'
    })

    const blob = new Blob([response], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `logs-${data.serialNumber}-${new Date()
      .toISOString()
      .slice(0, 19)
      .replace(/:/g, '-')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    return response
  }

  return { mutate: getDownloadLogs, ...rest }
}

export const usePostMessageRead = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/tts-messages-read', 'POST')

  const postMessageRead = async (data: ISerialNumberPayload) => {
    await mutate({ data })
  }

  return { data: data as ICommandReadMessage, mutate: postMessageRead, ...rest }
}

export const usePostMessageWrite = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/tts-messages-write', 'POST')

  const postMessageWrite = async (data: IDeviceWriteMessage) => {
    await mutate({ data })
  }

  return { data: data as ICommandWriteMessage, mutate: postMessageWrite, ...rest }
}

export const usePostPowerInfo = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/power-module-info', 'POST')

  const postPowerInfo = async (data: IDevicePowerInfo) => {
    await mutate({ data })
  }

  return { data: data as ICommandsPowerInfo, mutate: postPowerInfo, ...rest }
}

export const usePostPowerCommand = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/power-module-command', 'POST')

  const postPowerCommand = async (data: IDevicePowerCommand) => {
    await mutate({ data })
  }

  return { data: data as ICommandsPowerCommand, mutate: postPowerCommand, ...rest }
}

export const usePostShellCommand = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/exec-shell', 'POST')

  const postShellCommand = async (data: IDeviceShellCommand) => {
    return (await mutate({ data })) as ICommandsShellCommand
  }

  return { data: data as ICommandsShellCommand, mutate: postShellCommand, ...rest }
}

/**
 * Le o cadastro das cameras IP, os parametros da janela e o estado da gravacao.
 * A senha nao vem na resposta.
 */
export const usePostVideoCamerasRead = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/video-cameras-read', 'POST')

  const postVideoCamerasRead = async (data: ISerialNumberPayload) =>
    (await mutate({ data })) as IVideoCamerasRead

  return { data: data as IVideoCamerasRead, mutate: postVideoCamerasRead, ...rest }
}

/**
 * Grava o cadastro das cameras IP.
 *
 * A escrita e' DECLARATIVA: posicao ausente do payload e' REMOVIDA do
 * aparelho. Envie sempre a lista completa desejada.
 */
export const usePostVideoCamerasWrite = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/video-cameras-write', 'POST')

  const postVideoCamerasWrite = async (data: IVideoCamerasWritePayload) =>
    (await mutate({ data })) as IVideoCamerasWrite

  return { data: data as IVideoCamerasWrite, mutate: postVideoCamerasWrite, ...rest }
}

export const usePostListLogTags = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/list-log-tags', 'POST')

  const postListLogTags = async (data: ISerialNumberPayload) => {
    return await mutate({ data })
  }

  return { data: data as IListLogTags, mutate: postListLogTags, ...rest }
}

export const usePostEnableLogTags = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/enable-log-tags', 'POST')

  const postEnableLogTags = async (data: IEnableLogTagPayload) => {
    return await mutate({ data })
  }

  return { data: data as IEnabledTagsResponse, mutate: postEnableLogTags, ...rest }
}

export const usePostDeviceRestore = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/device-asset-restore', 'POST')

  const postDeviceRestore = async (data: IDeviceRestorePayload) => {
    return await mutate({ data })
  }

  return {
    data: data as IDeviceRestoreResponse,
    mutate: postDeviceRestore,
    ...rest
  }
}

export const usePostDeviceUpload = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/device-asset-upload', 'POST')

  const postDeviceUpload = async (data: IDeviceUploadPayload) => {
    return await mutate({ data })
  }

  return { data, mutate: postDeviceUpload, ...rest }
}

/**
 * @param type recorte aplicado no cliente: `types` é array e não tem
 *   `FilterAttribute`, então o backend só aceita o filtro por `serialNumber`
 * @returns os backups do device do tipo pedido, já em ordem decrescente de
 *   `createdAt` — a ordenação padrão do backend
 */
export const useGetDeviceBackup = ({
  serialNumber,
  type
}: {
  serialNumber: string
  type: DeviceAssetFileType
}) => {
  const { data, ...rest } = useGet(
    {
      url: '/admin/device-asset-file',
      params: { 'serialNumber[eq]': serialNumber }
    },
    undefined
  )

  const response = data as { data: DeviceAssetFile[] } | undefined

  return {
    data: {
      data: (response?.data ?? []).filter((file) => file.types.includes(type))
    },
    ...rest
  }
}

export const usePostOfflineAccess = () => {
  const { data, mutate, ...rest } = useMutate(
    '/admin/offline-secret/counter-token',
    'POST'
  )

  const postOfflineAccess = async (data: IOfflineAccessPayload) => {
    return await mutate({ data })
  }

  return {
    data: data as IOfflineAccessResponse,
    mutate: postOfflineAccess,
    ...rest
  }
}

/** Intervalo padrão de polling do painel remoto (~1 fps, casado com o device). */
// ─── Análise QR Code (debug de vídeo da tela da câmera) ──────────────────────

/** Ordena o device a ligar/desligar a gravação de debug da tela da câmera. */
export const usePostQrcodeAnalysis = () => {
  const { mutate, ...rest } = useMutate('/mqtt/qrcode-analysis', 'POST')

  const postQrcodeAnalysis = async (data: IQrcodeAnalysisPayload) =>
    await mutate({ data })

  return { mutate: postQrcodeAnalysis, ...rest }
}

/**
 * Lista as capturas de debug do dispositivo (mais novas primeiro). O `mutate`
 * do SWR força o refresh depois de iniciar ou remover uma gravação.
 */
export const useGetDebugVideos = (serialNumber: string) => {
  const { data, ...rest } = useGet(
    {
      url: '/admin/device-debug-video',
      params: {
        'serialNumber[eq]': serialNumber,
        'order[desc]': 'createdAt',
        limit: 100,
        offset: 0
      }
    },
    undefined,
    { enabled: !!serialNumber }
  )

  return { data: data as { data: IDebugVideo[] }, ...rest }
}

/**
 * Baixa o thumbnail (poster) da captura como objectURL para exibir na lista.
 * POST com { id } no body (path estático, sem parâmetro na URL) para casar com
 * a Trie de permissões do componente de auth, que autoriza pelo path.
 */
export const useGetDebugVideoThumbnail = () => {
  const { mutate, ...rest } = useMutate('/admin/device-debug-video', 'POST')

  const getThumbnail = async (fileId: string) =>
    await mutate({
      responseType: 'blob',
      url: '/admin/device-debug-video/file/thumb',
      data: { id: fileId }
    }).then((response) => URL.createObjectURL(new Blob([response])))

  return { mutate: getThumbnail, ...rest }
}

/** Baixa o vídeo (mp4) como objectURL para o player. */
export const useGetDebugVideoBlob = () => {
  const { mutate, ...rest } = useMutate('/admin/device-debug-video', 'POST')

  const getVideo = async (fileId: string) =>
    await mutate({
      responseType: 'blob',
      url: '/admin/device-debug-video/file',
      data: { id: fileId }
    }).then((response) =>
      URL.createObjectURL(new Blob([response], { type: 'video/mp4' }))
    )

  return { mutate: getVideo, ...rest }
}

/** Faz o download do arquivo (vídeo .mp4 ou PDF de análise) para o disco. */
export const useDownloadDebugVideoFile = () => {
  const { mutate, ...rest } = useMutate('/admin/device-debug-video', 'POST')

  const download = async ({
    fileId,
    kind,
    fileName
  }: {
    fileId: string
    kind: 'video' | 'pdf'
    fileName: string
  }) => {
    const isPdf = kind === 'pdf'
    const response = await mutate({
      responseType: 'blob',
      url: isPdf
        ? '/admin/device-debug-video/file/pdf'
        : '/admin/device-debug-video/file',
      data: { id: fileId }
    })

    const blob = new Blob([response], {
      type: isPdf ? 'application/pdf' : 'video/mp4'
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = isPdf ? `${fileName}-analise.pdf` : fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    return response
  }

  return { mutate: download, ...rest }
}

/** Remove (hard delete) uma captura de debug. */
export const useDeleteDebugVideo = () => {
  const { mutate, ...rest } = useMutate('/admin/device-debug-video', 'DELETE')

  const deleteVideo = async (fileId: string) =>
    await mutate({ url: `/admin/device-debug-video/${fileId}` })

  return { mutate: deleteVideo, ...rest }
}

const ARGUS_INTERVAL_MS = 1000

/**
 * Streaming do painel remoto: enquanto `active`, faz polling do último frame de
 * tela do device via REST (~1 fps) e expõe uma data-URL pronta para o `<img>`.
 * Quando inativo, o SWR fica ocioso (key vazia) e o frame zera.
 */
export const useGetArgusFrame = (
  serialNumber: string,
  active: boolean,
  intervalMs: number = ARGUS_INTERVAL_MS
) => {
  const { data, ...rest } = useGet<IArgusFrameResponse>(
    { url: `/argus/frame/${serialNumber}` },
    undefined,
    {
      enabled: active && !!serialNumber,
      refreshInterval: intervalMs,
      revalidateOnFocus: false,
      revalidateOnReconnect: false
    }
  )

  const frame = data?.frame ?? null
  const frameDataUrl = frame
    ? `data:image/${frame.format};base64,${frame.image}`
    : null

  return { frame, frameDataUrl, ...rest }
}

/**
 * Liga/desliga o espelhamento de tela (Argus) do device. O backend dá flush na
 * fila de frames e relaya o comando ao dispositivo.
 */
export const useArgusControl = () => {
  const { mutate, ...rest } = useMutate('/argus/control', 'POST')

  const setEnabled = async (serialNumber: string, enabled: boolean) =>
    await mutate({ data: { serialNumber, enabled } })

  return { setEnabled, ...rest }
}

/**
 * Liga/desliga a câmera ao vivo (Watch) de uma câmera IP do device. Ligar
 * devolve onde assistir; o device desliga sozinho quando o prazo vence.
 */
export const useWatchControl = () => {
  const { mutate: startMutate, isLoading: starting } = useMutate(
    '/watch/start',
    'POST'
  )
  const { mutate: stopMutate, isLoading: stopping } = useMutate(
    '/watch/stop',
    'POST'
  )

  const start = async (
    serialNumber: string,
    position: number,
    durationS: number
  ) =>
    (await startMutate({
      data: { serialNumber, position, durationS }
    })) as IWatchStartResponse

  const stop = async (serialNumber: string, position: number) =>
    await stopMutate({ data: { serialNumber, position } })

  return { start, stop, isLoading: starting || stopping }
}

/**
 * Dispara no device o teste do reset por ausência de link: ele silencia a
 * comunicação com a controladora para que ela corte a energia do host — a única
 * recuperação de hardware do equipamento.
 *
 * Enquanto o teste corre o terminal fica travado, com a contagem regressiva na
 * tela e sem aceitar entrega nem retirada. Se o corte não vier dentro do prazo
 * do guarda, o app se reinicia sozinho.
 */
export const useAutoResetSimulate = () => {
  const { mutate, ...rest } = useMutate('/mqtt/auto-reset-simulate', 'POST')

  const start = async (serialNumber: string, guardMinutes?: number) =>
    await mutate({ data: { serialNumber, guardMinutes } })

  const cancel = async (serialNumber: string) =>
    await mutate({ data: { serialNumber, cancel: true } })

  return { start, cancel, ...rest }
}

/**
 * Dispara no device o teste de reset pelo monitor da controladora: ele encerra
 * a comunicação com a controladora pelo resto da sessão e mostra o modal do
 * teste até o monitor reiniciar o equipamento. O MQTT segue respondendo.
 *
 * Sem reset em 20 minutos (fixo no device), o teste é registrado como falha e
 * o app se reinicia.
 */
export const useResetMonitorTest = () => {
  const { mutate, ...rest } = useMutate('/mqtt/reset-monitor-test', 'POST')

  const start = async (serialNumber: string) =>
    await mutate({ data: { serialNumber } })

  return { start, ...rest }
}

/**
 * Dispara um ciclo de reset da câmera no device (pulso no CAM_ENABLE). Só existe
 * em hardware Rockchip; nos demais o device responde NotFound.
 */
export const useCameraReset = () => {
  const { mutate, ...rest } = useMutate('/mqtt/camera-reset', 'POST')

  const reset = async (serialNumber: string, durationS: number) =>
    await mutate({ data: { serialNumber, durationS } })

  return { reset, ...rest }
}

/**
 * Injeta um toque na tela do device na coordenada normalizada (0..1). O backend
 * relaya o clique ao dispositivo, que sintetiza o toque na própria janela.
 */
export const useArgusClick = () => {
  const { mutate, ...rest } = useMutate('/argus/click', 'POST')

  const sendClick = async (serialNumber: string, x: number, y: number) =>
    await mutate({ data: { serialNumber, x, y } })

  return { sendClick, ...rest }
}

export const useGetSeedBoxesService = (
  serialNumber: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mqtt/automated-delivery/boxes/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber, revalidateOnFocus: false, ...options }
  )

  return { data: data as ISeedBoxesResponse, ...rest }
}

export const usePostSeedDeliveryOpenTokenService = () => {
  const { data, mutate, ...rest } = useMutate(
    '/mqtt/delivery-request-open-token',
    'POST'
  )

  const postSeedDeliveryOpenToken = async (serialNumber: string) => {
    const result = (await mutate({ data: { serialNumber } })) as
      | { response?: ISeedDeliveryOpenToken }
      | undefined
    return result?.response
  }

  return { data, mutate: postSeedDeliveryOpenToken, ...rest }
}

export const usePostSeedDeliveryService = () => {
  const { mutate, ...rest } = useMutate('/mqtt/automated-delivery', 'POST')

  const postSeedDelivery = async (data: ISeedDeliveryPayload) => {
    const result = (await mutate({ data })) as
      | { response?: ISeedDeliveryResponse }
      | undefined
    return result?.response
  }

  return { mutate: postSeedDelivery, ...rest }
}

/**
 * @returns a encomenda ativa da porta, ou undefined enquanto ela não tiver subido
 */
export const useGetSeedDeliveryStatusService = () => {
  const { mutate, ...rest } = useMutate('/delivery/search', 'POST')

  const getSeedDeliveryStatus = async (serialNumber: string, port: number) => {
    const result = (await mutate({
      data: {
        query: '',
        filters: [
          { attribute: 'mlSN', operator: 'eq', value: serialNumber },
          { attribute: 'tag', operator: 'eq', value: port },
          { attribute: 'finished', operator: 'eq', value: false }
        ],
        order: { attribute: 'createdAt', direction: 'desc' },
        limit: 1,
        offset: 0,
        expand: true
      }
    })) as { data?: ITransactionsResponse[] } | undefined

    return result?.data?.[0]
  }

  return { mutate: getSeedDeliveryStatus, ...rest }
}

export const usePostPowerAlarmReadService = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/power-alarm-read', 'POST')

  const postPowerAlarmRead = async (data: ISerialNumberPayload) =>
    (await mutate({ data })) as IPowerAlarmResponse

  return { data: data as IPowerAlarmResponse, mutate: postPowerAlarmRead, ...rest }
}

export const usePostPowerAlarmCommandService = () => {
  const { data, mutate, ...rest } = useMutate('/mqtt/power-alarm-command', 'POST')

  const postPowerAlarmCommand = async (data: IPowerAlarmCommandPayload) =>
    (await mutate({ data })) as IPowerAlarmResponse

  return { data: data as IPowerAlarmResponse, mutate: postPowerAlarmCommand, ...rest }
}

/**
 * @param values valores do formulário; `minutes` só segue para inibir a sirene
 *   e desarmar — o backend recusa o campo em rearmar e consultar status
 * @returns o corpo aceito por `/ezvault/alarm-command`
 */
export const toAlarmCommandPayload = (
  serialNumber: string,
  { action, minutes, expiresIntervalHours, credits }: IAlarmCommandForm
): IAlarmCommandPayload => ({
  serialNumber,
  action,
  ...(action === 'inhibit-siren' || action === 'disable'
    ? { minutes: Number(minutes) }
    : {}),
  expiresIntervalHours: Number(expiresIntervalHours),
  credits: Number(credits)
})

export const usePostAlarmCommandService = () => {
  const { data, mutate, ...rest } = useMutate('/ezvault/alarm-command', 'POST')

  const postAlarmCommand = async (data: IAlarmCommandPayload) =>
    (await mutate({ data })) as IAlarmCommandResponse

  return { data: data as IAlarmCommandResponse, mutate: postAlarmCommand, ...rest }
}

export const usePostAlarmCommandWhatsappService = () => {
  const { data, mutate, ...rest } = useMutate(
    '/ezvault/alarm-command/whatsapp',
    'POST'
  )

  const postAlarmCommandWhatsapp = async (data: IAlarmCommandWhatsappPayload) =>
    (await mutate({ data })) as IAlarmCommandWhatsappResponse

  return {
    data: data as IAlarmCommandWhatsappResponse,
    mutate: postAlarmCommandWhatsapp,
    ...rest
  }
}

/**
 * @param phone telefone com ou sem máscara, com ou sem o DDI
 * @returns só dígitos, com o DDI 55
 */
export const toWhatsappPhone = (phone?: string) => {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!digits) return ''

  return digits.startsWith('55') && (digits.length === 12 || digits.length === 13)
    ? digits
    : `55${digits}`
}

/**
 * @param tags boxes a abrir; quando o formulário não escolhe boxes, são os
 *   selecionados antes de abrir o modal
 * @returns o corpo aceito por `/ezvault/inspection-open`, com exatamente um
 *   destinatário: `userId` ou `guest`
 */
export const toInspectionOpenPayload = (
  serialNumber: string,
  {
    recipientKind,
    userId,
    guestName,
    guestPhone,
    expiresIntervalHours,
    credits
  }: IInspectionOpenForm,
  tags: number[]
): IInspectionOpenPayload => ({
  serialNumber,
  expiresIntervalHours: Number(expiresIntervalHours),
  credits: Number(credits),
  tags,
  ...(recipientKind === 'user'
    ? { userId }
    : { guest: { phone: toWhatsappPhone(guestPhone), name: guestName.trim() } })
})

/**
 * @param managers gestores do condomínio, de `/condo-manager`; o `id` deles é
 *   o do vínculo com o condomínio, o usuário é o `userId`
 * @returns backoffice e gestores numa lista só, sem repetir o usuário que está
 *   nas duas; quem não tem `userId` fica de fora
 */
export const toInspectionUsers = (
  backoffice: IBackofficeUser[],
  managers: INewAgentResponse[]
): IInspectionUser[] => {
  const users = new Map<string, IInspectionUser>()

  backoffice.forEach(({ id, name, phone }) =>
    users.set(id, { id, name, phone, kind: 'backoffice' })
  )

  managers.forEach(({ userId, agentName, phone }) => {
    if (!userId) return

    const known = users.get(userId)
    if (known) {
      if (!known.phone && phone) users.set(userId, { ...known, phone })
      return
    }

    users.set(userId, {
      id: userId,
      name: fixNameCase(agentName ?? ''),
      phone: phone || undefined,
      kind: 'manager'
    })
  })

  return [...users.values()]
}

export const usePostInspectionOpenService = () => {
  const { data, mutate, ...rest } = useMutate('/ezvault/inspection-open', 'POST')

  const postInspectionOpen = async (data: IInspectionOpenPayload) =>
    (await mutate({ data })) as IInspectionOpenResponse

  return { data: data as IInspectionOpenResponse, mutate: postInspectionOpen, ...rest }
}

export const usePostInspectionOpenWhatsappService = () => {
  const { data, mutate, ...rest } = useMutate(
    '/ezvault/inspection-open/whatsapp',
    'POST'
  )

  const postInspectionOpenWhatsapp = async (
    data: IInspectionOpenWhatsappPayload
  ) => (await mutate({ data })) as IInspectionOpenWhatsappResponse

  return {
    data: data as IInspectionOpenWhatsappResponse,
    mutate: postInspectionOpenWhatsapp,
    ...rest
  }
}

export const useGetOpenBoxManagersService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/mqtt/get-managers-for-open-operations' },
    undefined,
    { revalidateOnFocus: false, ...options }
  )

  return { data: data as IOpenBoxManager[] | undefined, ...rest }
}

export const usePostOpenBoxTokenService = () => {
  const { mutate, ...rest } = useMutate(
    '/mqtt/panel-open/request-token',
    'POST'
  )

  const postOpenBoxToken = async (data: IOpenBoxTokenPayload) =>
    (await mutate({ data })) as IOpenBoxTokenResponse | undefined

  return { mutate: postOpenBoxToken, ...rest }
}

/**
 * @returns o desfecho do token; token errado, bloqueado ou vencido também
 * chega como 200, só no `status`
 */
export const usePostOpenBoxConfirmService = () => {
  const { mutate, ...rest } = useMutate('/mqtt/panel-open/confirm', 'POST')

  const postOpenBoxConfirm = async (data: IOpenBoxConfirmPayload) =>
    (await mutate({ data })) as IOpenBoxConfirmResponse | undefined

  return { mutate: postOpenBoxConfirm, ...rest }
}

export const usePostOpenBoxStatusService = () => {
  const { mutate, ...rest } = useMutate('/mqtt/panel-open/status', 'POST')

  const postOpenBoxStatus = async (requestId: string) =>
    (await mutate({ data: { requestId } })) as
      | IOpenBoxStatusResponse
      | undefined

  return { mutate: postOpenBoxStatus, ...rest }
}
