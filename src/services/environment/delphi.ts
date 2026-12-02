import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IArtifact } from '@/pages/manufacturing/types'
import type {
  DelphiDeployCurrent,
  DelphiEvents,
  DelphiHistoryPage,
  DelphiHistoryQuery,
  DelphiHost,
  DelphiInstall,
  DelphiInstallRequest,
  DelphiOverview,
  DelphiRestart,
  DelphiSeries,
  DelphiThreadStack,
  DelphiWindow
} from '@/pages/environment/types'
import type { CustomSWRConfiguration, PaginationInfo } from '@/types/common'

const BASE = '/delphi'

const downloadBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

const hostPath = (hostId: string) =>
  `${BASE}/hosts/${encodeURIComponent(hostId)}`

export const useGetDelphiHostsService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet({ url: `${BASE}/hosts` }, undefined, options)

  return { data: data as DelphiHost[] | undefined, ...rest }
}

export const useGetDelphiOverviewService = (
  hostId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${hostPath(hostId ?? '')}/overview` },
    undefined,
    { enabled: !!hostId, ...options }
  )

  return { data: data as DelphiOverview | undefined, ...rest }
}

export const useGetDelphiSeriesService = (
  hostId?: string,
  serviceName?: string,
  window?: DelphiWindow,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${hostPath(hostId ?? '')}/services/${encodeURIComponent(serviceName ?? '')}/series`,
      params: { window }
    },
    undefined,
    { enabled: !!hostId && !!serviceName, ...options }
  )

  return { data: data as DelphiSeries | undefined, ...rest }
}

export const useGetDelphiStacksService = (
  hostId?: string,
  serviceName?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${hostPath(hostId ?? '')}/services/${encodeURIComponent(serviceName ?? '')}/stacks`,
      params: { limit: 20 }
    },
    undefined,
    { enabled: !!hostId && !!serviceName, ...options }
  )

  return { data: data as DelphiThreadStack[] | undefined, ...rest }
}

export const usePostDelphiStacksService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const capture = async (hostId: string, serviceName: string) =>
    (await mutate({
      url: `${hostPath(hostId)}/services/${encodeURIComponent(serviceName)}/stacks`
    })) as DelphiThreadStack

  return { capture, ...rest }
}

export const useGetDelphiEventsService = (
  hostId?: string,
  query?: { window?: DelphiWindow; category?: string; serviceName?: string },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${hostPath(hostId ?? '')}/events`,
      params: { ...query, limit: 200 }
    },
    undefined,
    { enabled: !!hostId, ...options }
  )

  return { data: data as DelphiEvents | undefined, ...rest }
}

export const useGetDelphiHistoryService = (
  hostId?: string,
  query?: DelphiHistoryQuery & { offset: number; limit: number },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${hostPath(hostId ?? '')}/history`, params: query },
    undefined,
    { enabled: !!hostId && !!query, ...options }
  )

  return { data: data as DelphiHistoryPage | undefined, ...rest }
}

export const useExportDelphiHistoryService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'GET')

  /**
   * @param query filtros da aba Histórico; o ews038 devolve CSV com `;` e BOM
   * @param fileName nome do arquivo baixado
   */
  const exportCsv = async (
    hostId: string,
    query: DelphiHistoryQuery,
    fileName: string
  ) => {
    const blob = (await mutate({
      url: `${hostPath(hostId)}/history/export`,
      params: query,
      responseType: 'blob'
    })) as Blob | undefined
    if (blob) downloadBlob(blob, fileName)
  }

  return { exportCsv, ...rest }
}

export const usePostDelphiRestartService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const restart = async (hostId: string, serviceName: string, reason: string) =>
    (await mutate({
      url: `${hostPath(hostId)}/services/${encodeURIComponent(serviceName)}/restart`,
      data: { reason }
    })) as DelphiRestart

  return { restart, ...rest }
}

export const useGetDelphiDeployService = (
  hostId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${hostPath(hostId ?? '')}/deploy` },
    undefined,
    { enabled: !!hostId, ...options }
  )

  return { data: data as DelphiDeployCurrent | undefined, ...rest }
}

export const usePostDelphiInstallService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const install = async (hostId: string, request: DelphiInstallRequest) =>
    (await mutate({
      url: `${hostPath(hostId)}/deploy/install`,
      data: request
    })) as DelphiInstall

  return { install, ...rest }
}

export const useGetDelphiInstallsService = (
  hostId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${hostPath(hostId ?? '')}/deploy/installs`, params: { limit: 20 } },
    undefined,
    { enabled: !!hostId, ...options }
  )

  return { data: data as DelphiInstall[] | undefined, ...rest }
}

/** Bundles que a pipeline do Delphi publica no ews023 (kind TOOL, type delphiServices). */
export const DELPHI_ARTIFACT_TYPE = 'delphiServices'
const DELPHI_RELEASES_LIMIT = 500

export const useGetDelphiReleasesService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/artifacts',
      params: {
        'deviceType[eq]': DELPHI_ARTIFACT_TYPE,
        'order[desc]': 'createdAt',
        limit: DELPHI_RELEASES_LIMIT
      }
    },
    undefined,
    options
  )

  return {
    data: data as { data: IArtifact[]; info: PaginationInfo } | undefined,
    ...rest
  }
}
