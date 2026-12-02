/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'

import {
  MODEM_FLEET_LIMIT,
  MODEM_SITE_FILTER_KEY,
  useGetModemClientsService,
  useGetWifiPasswordService,
  useGetAdminPasswordService,
  useIdentifyModemService,
  useResetPulseModemService,
  useGetModemResetPulseService,
  useRotateAdminPasswordService,
  useRotateWifiPasswordService,
  useUpdateModemSettingsService,
  useGetModemSettingsCodeService,
  useGetModemSettingsService,
  useProvisionModemService,
  useSearchModemsService,
  useGetTopologyService,
  useCreateNodeService,
  useUpdateNodeService,
  useRemoveNodeService,
  useGetAssetsService,
  useGetModemByIdService,
  useGetModemConnectionService,
  useGetModemLiveStatusService,
  useGetModemUsageService,
  useGetModemSimLineService,
  useUpdateModemService,
  useGetModemModelsService,
  useGetDiagramService,
  useSaveTopologyService,
  useGetSitesService,
  ASSET_KIND_FILTER_KEY,
  ASSET_STATUS_FILTER_KEY
} from '@/services/network-devices'
import { useGet } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type {
  IDiagram,
  IModemClientsResponse,
  IModemResetPulse,
  IModemSettings,
  INetworkAsset,
  INetworkNode,
  ModemConnectionPeriod,
  ModulockerKind,
  NetworkAssetKind,
  NetworkAssetStatus
} from '@/pages/network-devices/types'

/**
 * @param params filtros ativos; com local, busca a frota inteira e recorta a página aqui
 * @returns `modemsTruncated` quando a frota passa de `MODEM_FLEET_LIMIT` e o local fica incompleto
 */
export const useServicesSearchModems = (params: Record<string, unknown>) => {
  const siteId = params[MODEM_SITE_FILTER_KEY] as string | undefined

  const requestParams = siteId
    ? { ...params, limit: MODEM_FLEET_LIMIT, offset: 0 }
    : params

  const { data, mutate, isLoading, isValidating } = useSearchModemsService(
    requestParams,
    { keepPreviousData: true }
  )

  const limit = Number(params.limit) || 20
  const offset = Number(params.offset) || 0

  const page = useMemo(() => {
    if (!siteId) return { modemsData: data?.data, modemsInfo: data?.info }

    const matching = (data?.data ?? []).filter(
      (modem) => modem.siteId === siteId
    )
    const modemsData = matching.slice(offset, offset + limit)

    return {
      modemsData,
      modemsInfo: {
        limit,
        offset,
        size: modemsData.length,
        total: matching.length
      }
    }
  }, [data, siteId, limit, offset])

  return {
    ...page,
    modemsTruncated: !!siteId && (data?.info?.total ?? 0) > MODEM_FLEET_LIMIT,
    searchModems: () => mutate(),
    loadingModems: isLoading,
    refreshingModems: isValidating
  }
}

export const useServicesInstallationSites = () => {
  const { data, isLoading, isValidating, mutate } = useGetSitesService()

  return {
    sites: data ?? [],
    loadingSites: isLoading,
    refreshingSites: isValidating,
    refetchSites: () => mutate()
  }
}

export const useServicesCreateModem = () => {
  const { mutate: createModem, isLoading: creatingModem } =
    useProvisionModemService()

  return { createModem, creatingModem }
}

/**
 * @param modemId aparelho
 * @param enabled dispara a busca; sem ele o código não é buscado
 */
export const useServicesModemSettingsCode = (
  modemId?: string,
  enabled = true
) => {
  const { data, isLoading } = useGetModemSettingsCodeService(modemId, {
    enabled
  })

  return { settingsCode: data, loadingSettingsCode: isLoading }
}

export const useServicesModemSettings = (
  modemId?: string,
  enabled?: boolean
) => {
  const { data, isLoading } = useGetModemSettingsService(modemId, { enabled })

  return { modemSettings: data as IModemSettings, loadingSettings: isLoading }
}

export const useServicesModemClients = (
  modemId?: string,
  enabled?: boolean
) => {
  const { data, isLoading, mutate } = useGetModemClientsService(modemId, {
    enabled
  })

  return {
    clients: (data as IModemClientsResponse)?.clients ?? [],
    reachable: (data as IModemClientsResponse)?.reachable ?? false,
    loadingClients: isLoading,
    refetchClients: () => mutate()
  }
}

export const useServicesUpdateModemSettings = (modemId?: string) => {
  const { mutate: updateSettings, isLoading: savingSettings } =
    useUpdateModemSettingsService(modemId)

  return { updateSettings, savingSettings }
}

export const useServicesRotateWifiPassword = (modemId?: string) => {
  const { mutate: rotatePassword, isLoading: rotatingPassword } =
    useRotateWifiPasswordService(modemId)

  return { rotatePassword, rotatingPassword }
}

export const useServicesWifiPassword = (
  modemId?: string,
  enabled?: boolean
) => {
  const { data, error, isLoading } = useGetWifiPasswordService(modemId, {
    enabled
  })

  return {
    wifiPassword: (data as { wifiPassword?: string })?.wifiPassword,
    forbidden:
      (error as { response?: { status?: number } })?.response?.status === 403,
    loadingPassword: isLoading
  }
}

export const useServicesIdentifyModem = (modemId?: string) => {
  const { mutate: identify, isLoading: identifying } =
    useIdentifyModemService(modemId)

  return { identify, identifying }
}

export const useServicesResetPulseModem = (modemId?: string) => {
  const { mutate: sendResetPulse, isLoading: sendingResetPulse } =
    useResetPulseModemService(modemId)

  return { sendResetPulse, sendingResetPulse }
}

/**
 * @param modemId aparelho
 * @param watching consulta o último pulso a cada 2 s enquanto ligado
 * @param onUpdate recebe cada leitura do último pulso feita durante o acompanhamento
 */
export const useServicesModemResetPulse = (
  modemId: string | undefined,
  watching: boolean,
  onUpdate: (pulse: IModemResetPulse) => void
) => {
  const { data, isLoading } = useGetModemResetPulseService(modemId, {
    enabled: watching && !!modemId,
    refreshInterval: 2000,
    onSuccess: onUpdate
  })

  return { resetPulse: data, loadingResetPulse: isLoading }
}

export const useServicesRotateAdminPassword = (modemId?: string) => {
  const { mutate: rotateAdminPassword, isLoading: rotatingAdminPassword } =
    useRotateAdminPasswordService(modemId)

  return { rotateAdminPassword, rotatingAdminPassword }
}

export const useServicesAdminPassword = (
  modemId?: string,
  enabled?: boolean
) => {
  const { data, error, isLoading } = useGetAdminPasswordService(modemId, {
    enabled
  })

  return {
    adminUser: (data as { adminUser?: string })?.adminUser,
    adminPassword: (data as { adminPassword?: string })?.adminPassword,
    adminForbidden:
      (error as { response?: { status?: number } })?.response?.status === 403,
    loadingAdminPassword: isLoading
  }
}

/**
 * @param kind tipo ativo nas pílulas do bottom sheet
 */
export const useServicesModulockerCatalog = (kind?: string) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const url = (() => {
    switch (kind) {
      case 'condo':
        return `/modulockerLegacy/${accountType}`
      case 'condo-evo':
        return '/devices'
      case 'mlsw':
        return '/mlsw/options'
      case 'self-storage':
        return `/gvoffline/set/${accountType}`
      default:
        return undefined
    }
  })()

  const { data, isLoading } = useGet({ url }, undefined, {
    enabled: !!url && !!accountType
  })

  const rows = ((data as any)?.data ?? data ?? []) as any[]

  const catalog = Array.isArray(rows)
    ? rows
        .map((row) => ({
          kind: kind as ModulockerKind,
          serialNumber: row.serialNumber ?? row.serial ?? row.code ?? '',
          description: row.description ?? row.name ?? null
        }))
        .filter((item) => item.serialNumber)
    : []

  return { catalog, loadingCatalog: isLoading }
}

const ALL_MODEMS_PARAMS = { limit: MODEM_FLEET_LIMIT }

export const useServicesAllModems = () => {
  const { data, isLoading } = useSearchModemsService(ALL_MODEMS_PARAMS)

  return { modems: data?.data ?? [], loadingModems: isLoading }
}

/**
 * @param modemId aparelho na raiz
 * @param enabled dispara a busca
 */
export const useServicesTopology = (modemId?: string, enabled?: boolean) => {
  const { data, isLoading, mutate } = useGetTopologyService(modemId, {
    enabled
  })

  return {
    topology: (data as INetworkNode[]) ?? [],
    loadingTopology: isLoading,
    refetchTopology: () => mutate()
  }
}

export const useServicesCreateNode = (modemId?: string) => {
  const { mutate: createNode, isLoading: creatingNode } =
    useCreateNodeService(modemId)

  return { createNode, creatingNode }
}

export const useServicesUpdateNode = (nodeId?: string) => {
  const { mutate: updateNode, isLoading: updatingNode } =
    useUpdateNodeService(nodeId)

  return { updateNode, updatingNode }
}

export const useServicesRemoveNode = (nodeId?: string) => {
  const { mutate: removeNode, isLoading: removingNode } =
    useRemoveNodeService(nodeId)

  return { removeNode, removingNode }
}

export const useServicesAssets = (
  filter?: { kind?: NetworkAssetKind; status?: NetworkAssetStatus },
  enabled?: boolean
) => {
  const { data, isLoading, mutate } = useGetAssetsService(
    {
      [ASSET_KIND_FILTER_KEY]: filter?.kind,
      [ASSET_STATUS_FILTER_KEY]: filter?.status
    },
    { enabled }
  )

  return {
    assets: (data as INetworkAsset[]) ?? [],
    loadingAssets: isLoading,
    refetchAssets: () => mutate()
  }
}

export const useServicesModem = (modemId?: string, enabled?: boolean) => {
  const { data, isLoading, mutate } = useGetModemByIdService(modemId, {
    enabled
  })

  return { modem: data, loadingModem: isLoading, refetchModem: () => mutate() }
}

export const useServicesModemConnection = (
  modemId: string | undefined,
  period: ModemConnectionPeriod
) => {
  const { data, isLoading, isValidating, mutate } = useGetModemConnectionService(
    modemId,
    period
  )

  return {
    connection: data,
    loadingConnection: isLoading,
    refreshingConnection: isValidating,
    refetchConnection: () => mutate()
  }
}

export const useServicesModemSimLine = (modemId: string | undefined) => {
  const { data, isLoading, isValidating, mutate } =
    useGetModemSimLineService(modemId)

  return {
    simLine: data,
    loadingSimLine: isLoading,
    validatingSimLine: isValidating,
    refetchSimLine: () => mutate()
  }
}

export const useServicesModemLiveStatus = (modemId: string | undefined) => {
  const { data, isLoading, isValidating, mutate } =
    useGetModemLiveStatusService(modemId)

  return {
    liveStatus: data,
    loadingLiveStatus: isLoading,
    readingLiveStatus: isValidating,
    rereadLiveStatus: () => mutate()
  }
}

export const useServicesModemUsage = (
  modemId: string | undefined,
  from: string | undefined
) => {
  const { data, isLoading, isValidating, mutate } = useGetModemUsageService(
    modemId,
    from
  )

  return {
    usage: data,
    loadingUsage: isLoading,
    validatingUsage: isValidating,
    refetchUsage: () => mutate()
  }
}

export const useServicesUpdateModem = (modemId?: string) => {
  const { mutate: updateModem, isLoading: updatingModem } =
    useUpdateModemService(modemId)

  return { updateModem, updatingModem }
}

export const useServicesModemModels = () => {
  const { data, isLoading } = useGetModemModelsService()

  return { models: data ?? [], loadingModels: isLoading }
}

export const useServicesDiagram = (modemId?: string, enabled?: boolean) => {
  const { data, isLoading, mutate } = useGetDiagramService(modemId, {
    enabled
  })

  return {
    diagram: (data as IDiagram) ?? { modemLayout: null, annotations: [] },
    loadingDiagram: isLoading,
    refetchDiagram: () => mutate()
  }
}

export const useServicesSaveTopology = (modemId?: string) => {
  const { mutate: saveTopology, isLoading: savingTopology } =
    useSaveTopologyService(modemId)

  return { saveTopology, savingTopology }
}
