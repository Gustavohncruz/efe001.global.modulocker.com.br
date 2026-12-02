/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from "@/hooks/useHttpRequest"
import { loginStore } from "@/store/login.store"
import type { Pagination } from "@/types/common"
import type { IApkList, IConnDetailsResponse, IDataApkUpdate, IDbList, IDraftSettings, IExecSQL, IInspectionOpenPayload, IInspectionOpenResponse, IInspectionOpenWhatsappPayload, IInspectionOpenWhatsappResponse, INormalizeBoxes, IPostDraftSettings, IPostNetAdaptStat, IShellCommandPayload, IShellCommandResult, ISimCardConnStatus, ITechnicalTicket, ITerminateTransactions, PutSimCard } from "@/pages/legacy/types"

export const useGetDraftSettings = (serialNumber: string) => {
  const { data, ...rest } = useGet(
    {
      url: `/legacyactions/draftsettings/${serialNumber}`,
    },
    undefined
  )

  return {
    data: data as IDraftSettings,
    ...rest,
  }
}

export const usePostLegacyDraftSettings = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/draftsettings', 'POST')

  const postLegacyDraftSettings = async (data: IPostDraftSettings) =>
    await mutate({
      data,
    }).then((res) => {
      return res
    })

  return { mutate: postLegacyDraftSettings, ...rest }
}

export const usePostStatusBySerialNumber = () => {
  const { mutate, ...rest } = useMutate('/mlproxy/command', 'POST')

  const data = {
    command: 0,
    args: {},
  }

  const postStatusBySerialNumber = async (serialNumber: string) =>
    await mutate({
      headers: {
        serial: serialNumber,
      },
      data,
    })

  return { mutate: postStatusBySerialNumber, ...rest }
}

export const usePostNormalizeBox = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/normalizebox', 'POST')

  const postNormalizeBox = async (data: INormalizeBoxes) => {
    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postNormalizeBox, ...rest }
}

export const usePostNetAdaptStat = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/netadaptstat', 'POST')

  const postNetAdaptStat = async (data: IPostNetAdaptStat) =>
    await mutate({
      data,
    })

  return { mutate: postNetAdaptStat, ...rest }
}

export const useGetNetAdaptStat = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { mutate, ...rest } = useMutate('/legacyactions/netstat', 'GET')

  const getNetAdaptStat = async () =>
    await mutate({
      url: `/legacyactions/netstat/${accountType}`,
    })

  return {
    mutate: getNetAdaptStat,
    ...rest,
  }
}

export const usePostExecSQL = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/execsql', 'POST')

  const postExecSQL = async (data: IExecSQL) =>
    await mutate({
      data,
    })

  return { mutate: postExecSQL, ...rest }
}

export const usePostCopyTable = () => {
  const { mutate, ...rest } = useMutate(
    '/legacyactions/database/upload/trigger',
    'POST'
  )

  const postCopyTable = async (serialNumber: string) =>
    await mutate({
      url: `/legacyactions/database/upload/trigger/${serialNumber}`,
    })

  return { mutate: postCopyTable, ...rest }
}

export const useGetDbList = (serialNumber: string) => {
  const { data, ...rest } = useGet(
    {
      url: `/legacyactions/database/files/${serialNumber}`,
    },
    undefined
  )

  return {
    data: data as IDbList,
    ...rest,
  }
}

export const usePostCloneStart = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/clonestart/', 'POST')

  const postCloneStart = async (modulockerId: string) => {
    const data = { modulocker: modulockerId }

    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postCloneStart, ...rest }
}

export const usePostCloneFinish = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/clonefinish/', 'POST')

  const postCloneFinish = async (modulockerId: string) => {
    const data = { modulocker: modulockerId }

    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postCloneFinish, ...rest }
}

export const usePostMenuNetwork = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/menu/network', 'POST')

  const postMenuNetwork = async (modulockerId: string) => {
    const data = { modulocker: modulockerId }

    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postMenuNetwork, ...rest }
}

export const usePostMenuSystem = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/menu/system', 'POST')

  const postMenuSystem = async (modulockerId: string) => {
    const data = { modulocker: modulockerId }

    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postMenuSystem, ...rest }
}

export const usePostMenuModulocker = () => {
  const { mutate, ...rest } = useMutate(
    '/legacyactions/menu/modulocker',
    'POST'
  )

  const postMenuModulocker = async (modulockerId: string) => {
    const data = { modulocker: modulockerId }

    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postMenuModulocker, ...rest }
}

export const usePostRecoveryPin = () => {
  const { mutate, ...rest } = useMutate('/recovery/pin', 'POST')

  const postRecoveryPin = async (pin: string) => {
    const data = { pin }

    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postRecoveryPin, ...rest }
}

export const usePutSimCard = () => {
  const { mutate, ...rest } = useMutate('/simcard', 'PUT')

  const putSimCard = async (data: PutSimCard) => {
    const response = await mutate({
      url: `/simcard/${data.serialNumber}`,
      data: {
        simCard: data.simCard,
        technology: data.technology,
        carrier: data.carrier,
      },
    })

    return response
  }

  return { mutate: putSimCard, ...rest }
}

export const usePostResetSimCard = () => {
  const { mutate, ...rest } = useMutate('/simcard/reset', 'POST')

  const postResetSimCard = async (serialNumber: string) => {
    const response = await mutate({
      url: `/simcard/reset/${serialNumber}`,
    })

    return response
  }

  return { mutate: postResetSimCard, ...rest }
}

/** Diagnóstico de conexão do chip (operadora) no device. */
export const useGetConnStatus = (serialNumber: string) => {
  const { data, ...rest } = useGet(
    {
      url: `/simcard/connstatus/${serialNumber}`,
    },
    undefined
  )

  return {
    data: data as ISimCardConnStatus,
    ...rest,
  }
}

export const useGetConnectionLogLegacy = (mlId?: number) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `connectionlog/${accountType}`,
      params: {
        offset: 0,
        limit: '150',
        'order[desc]': 'createdAt',
        'mlId[eq]': mlId,
      },
    },
    undefined
  )

  return {
    data: data as {
      length: any
      map(arg0: (log: any) => { date: any; isConnected: any }): unknown
      data: IConnDetailsResponse[]
      info: Pagination
    },
    ...rest,
  }
}

export const usePostResetAndroid = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/resetandroid', 'POST')

  const postResetAndroid = async (serialNumber: string) => {
    const response = await mutate({
      url: `/legacyactions/resetandroid/${serialNumber}`,
    })

    return response
  }

  return { mutate: postResetAndroid, ...rest }
}

export const usePostListTransactions = () => {
  const { mutate, ...rest } = useMutate(
    '/legacyactions/listactivetransactions',
    'POST'
  )

  const postListTransactions = async (serialNumber: string) => {
    const response = await mutate({
      url: `/legacyactions/listactivetransactions/${serialNumber}`,
    })

    return response
  }

  return { mutate: postListTransactions, ...rest }
}

export const usePostReleaseTransactions = () => {
  const { mutate, ...rest } = useMutate(
    '/legacyactions/releasetransactions',
    'POST'
  )

  const postReleaseTransactions = async (data: ITerminateTransactions) => {
    const response = await mutate({
      data,
    })

    return response
  }

  return { mutate: postReleaseTransactions, ...rest }
}

export const useGetApkListing = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, mutate, ...rest } = useMutate('/apkupload', 'GET')

  const getApkListing = async () => await mutate({
    url: `/apkupload/${accountType}?deviceType[eq]=mlCondoLegacy&order[desc]=idx`
  })

  return { data: data as { data: IApkList[] }, mutate: getApkListing, ...rest }
}

export const usePostApkUpdate = () => {
  const { mutate, ...rest } = useMutate('/mlproxy/action', 'POST')

  const postApkUpdate = async (data: IDataApkUpdate) => {
    const response = await mutate({
      headers: {
        serial: data.serialNumber,
      },
      data: data.data,
    })

    return response
  }

  return { mutate: postApkUpdate, ...rest }
}

export const useDeleteForceDesconnection = () => {
  const { mutate, ...rest } = useMutate(
    '/modulockerLegacy/forcedesconnection',
    'DELETE'
  )

  const deleteForceDesconnection = async (serialNumber: string) =>
    await mutate({
      url: `/modulockerLegacy/forcedesconnection/${serialNumber}`,
    }).then((res) => res)

  return { mutate: deleteForceDesconnection, ...rest }
}

export const useDeleteRabbitUser = () => {
  const { mutate, ...rest } = useMutate(
    '/modulockerLegacy/rabbituser',
    'DELETE'
  )

  const deleteRabbitUser = async (serialNumber: string) =>
    await mutate({
      url: `/modulockerLegacy/rabbituser/${serialNumber}`,
    })

  return { mutate: deleteRabbitUser, ...rest }
}

export const usePostRabbitUser = () => {
  const { mutate, ...rest } = useMutate('/modulockerLegacy/rabbituser', 'POST')

  const postRabbitUser = async (serialNumber: string) =>
    await mutate({
      url: `/modulockerLegacy/rabbituser/${serialNumber}`,
    })

  return { mutate: postRabbitUser, ...rest }
}

export const usePostRestoreBoxes = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/restoreboxes', 'POST')

  const postRestoreBoxes = async (serialNumber: string) =>
    await mutate({
      data: { serialNumber },
    })

  return { mutate: postRestoreBoxes, ...rest }
}

export const usePostSyncMlDescription = () => {
  const { mutate, ...rest } = useMutate(
    '/modulockerLegacy/syncmldescription',
    'POST'
  )

  const postSyncMlDescription = async () =>
    await mutate({
      url: `/modulockerLegacy/syncmldescription/`,
    })

  return { mutate: postSyncMlDescription, ...rest }
}

/**
 * Gera o ticket cru do QR Code técnico — o device lê o QR e libera o menu de
 * manutenção. O ticket é de uso único e vem sem envelope: o valor da resposta é
 * codificado tal e qual no QR.
 */
export const usePostTechnicalQrCode = () => {
  const { data, mutate, ...rest } = useMutate('/cahtaticketraw/tecnico', 'POST')

  const postTechnicalQrCode = async () =>
    await mutate({
      url: '/cahtaticketraw/tecnico',
    })

  return {
    data: data as ITechnicalTicket,
    mutate: postTechnicalQrCode,
    ...rest,
  }
}

/**
 * Executa uma linha de shell no device (CMD_SHELL do app Qt legado).
 *
 * O device roda num sandbox com um conjunto fechado de comandos. O timeout é
 * elevado para 60s porque o axios global é 30s e o device pode levar até 45s.
 */
export const usePostLegacyShell = () => {
  const { mutate, ...rest } = useMutate('/actions/call/shell', 'POST')

  const postLegacyShell = async (payload: IShellCommandPayload) =>
    (await mutate({
      data: payload,
      timeout: 60000,
    })) as IShellCommandResult

  return { mutate: postLegacyShell, ...rest }
}

export const usePostLegacyLogs = () => {
  const { mutate, ...rest } = useMutate(
    '/legacyactions/startlogs',
    'POST'
  )

  const postLegacyLogs = async (serialNumber: string) =>
    await mutate({
      url: `/legacyactions/startlogs/${serialNumber}`,
    })

  return { mutate: postLegacyLogs, ...rest }
}

export const usePostLegacyDownloadLogs = () => {
  const { mutate, ...rest } = useMutate(
    '/devicelogs/download',
    'POST'
  )

  const postLegacyDownloadLogs = async (serialNumber: string) => {
    const response = await mutate({
      url: `/devicelogs/download/${serialNumber}`,
      responseType: 'blob',
    })

    const blob = new Blob([response], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `logs-${serialNumber}-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    return response
  }

  return { mutate: postLegacyDownloadLogs, ...rest }
}

export const usePostLegacyLogsFinish = () => {
  const { mutate, ...rest } = useMutate(
    '/legacyactions/stoplogs',
    'POST'
  )

  const postLegacyLogsFinish = async (serialNumber: string) =>
    await mutate({
      url: `/legacyactions/stoplogs/${serialNumber}`,
    })

  return { mutate: postLegacyLogsFinish, ...rest }
}
/**
 * Abertura de um box para inspeção. O destinatário é sempre uma pessoa externa
 * (`guest`): o painel legado não tem cadastro de usuários para escolher.
 */
export const usePostInspectionOpen = () => {
  const { mutate, ...rest } = useMutate('/legacy-inspection/inspection-open', 'POST')

  const postInspectionOpen = async (data: IInspectionOpenPayload) =>
    (await mutate({ data })) as IInspectionOpenResponse | undefined

  return { mutate: postInspectionOpen, ...rest }
}

export const usePostInspectionOpenWhatsapp = () => {
  const { mutate, ...rest } = useMutate(
    '/legacy-inspection/inspection-open/whatsapp',
    'POST',
  )

  const postInspectionOpenWhatsapp = async (
    data: IInspectionOpenWhatsappPayload,
  ) => (await mutate({ data })) as IInspectionOpenWhatsappResponse | undefined

  return { mutate: postInspectionOpenWhatsapp, ...rest }
}
