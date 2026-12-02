import {
  useExportDelphiHistoryService,
  useGetDelphiDeployService,
  useGetDelphiEventsService,
  useGetDelphiHistoryService,
  useGetDelphiHostsService,
  useGetDelphiInstallsService,
  useGetDelphiOverviewService,
  useGetDelphiReleasesService,
  useGetDelphiSeriesService,
  useGetDelphiStacksService,
  usePostDelphiInstallService,
  usePostDelphiRestartService,
  usePostDelphiStacksService
} from '@/services/environment'
import type {
  DelphiHistoryQuery,
  DelphiInstall,
  DelphiThreadStack,
  DelphiWindow
} from '@/pages/environment/types'
import { isInstallOpen } from '../helpers'

const DELPHI_REFRESH_MS = 30_000

const live = { refreshInterval: DELPHI_REFRESH_MS, revalidateOnFocus: true }

export const useServicesGetDelphiHosts = () => {
  const { data, isLoading } = useGetDelphiHostsService()

  return { hosts: data ?? [], loadingHosts: isLoading }
}

export const useServicesGetDelphiOverview = (hostId?: string) => {
  const { data, isLoading, isValidating, mutate } = useGetDelphiOverviewService(
    hostId,
    live
  )

  return {
    overview: data,
    getOverview: mutate,
    loadingOverview: isLoading,
    refreshingOverview: isValidating
  }
}

export const useServicesGetDelphiSeries = (
  hostId?: string,
  serviceName?: string,
  timeWindow?: DelphiWindow
) => {
  const { data, isLoading } = useGetDelphiSeriesService(
    hostId,
    serviceName,
    timeWindow,
    live
  )

  return { series: data, loadingSeries: isLoading }
}

/** Captura pendente espera a próxima coleta (até 1 min): atualiza a cada 15 s até sair de pendente. */
export const useServicesGetDelphiStacks = (
  hostId?: string,
  serviceName?: string
) => {
  const { data, isLoading, isValidating, mutate } = useGetDelphiStacksService(
    hostId,
    serviceName,
    {
      refreshInterval: (latest?: DelphiThreadStack[]) =>
        latest?.some((s) => s.status === 'pending') ? 15_000 : 0,
      revalidateOnFocus: true
    }
  )

  return {
    stacks: data ?? [],
    getStacks: mutate,
    loadingStacks: isLoading,
    refreshingStacks: isValidating
  }
}

export const useServicesDelphiCaptureStacks = () => {
  const { capture, isLoading } = usePostDelphiStacksService()

  return { captureStacks: capture, capturing: isLoading }
}

export const useServicesGetDelphiEvents = (
  hostId?: string,
  query?: { window?: DelphiWindow; category?: string; serviceName?: string }
) => {
  const { data, isLoading } = useGetDelphiEventsService(hostId, query, live)

  return { events: data, loadingEvents: isLoading }
}

export const useServicesDelphiRestart = () => {
  const { restart, isLoading } = usePostDelphiRestartService()

  return { restartService: restart, restarting: isLoading }
}

export const useServicesGetDelphiHistory = (
  hostId?: string,
  query?: DelphiHistoryQuery & { offset: number; limit: number }
) => {
  const { data, isLoading, isValidating } = useGetDelphiHistoryService(
    hostId,
    query,
    { revalidateOnFocus: false }
  )

  return {
    history: data,
    loadingHistory: isLoading,
    refreshingHistory: isValidating
  }
}

export const useServicesExportDelphiHistory = () => {
  const { exportCsv, isLoading } = useExportDelphiHistoryService()

  return { exportCsv, exporting: isLoading }
}

/** Lê a máquina pelo SSM a cada chamada (alguns segundos): sem atualização automática. */
export const useServicesGetDelphiDeploy = (hostId?: string) => {
  const { data, error, isLoading, isValidating, mutate } =
    useGetDelphiDeployService(hostId)

  return {
    current: data,
    currentError: error as
      | { response?: { data?: { message?: string } } }
      | undefined,
    getCurrent: mutate,
    loadingCurrent: isLoading,
    refreshingCurrent: isValidating
  }
}

export const useServicesGetDelphiReleases = () => {
  const { data, isLoading, isValidating, mutate } =
    useGetDelphiReleasesService()

  return {
    releases: data?.data ?? [],
    getReleases: mutate,
    loadingReleases: isLoading,
    refreshingReleases: isValidating
  }
}

export const useServicesDelphiInstall = () => {
  const { install, isLoading } = usePostDelphiInstallService()

  return { installRelease: install, requestingInstall: isLoading }
}

/** Instalação em andamento atualiza a lista a cada 10 s; parada, só ao pedir. */
export const useServicesGetDelphiInstalls = (hostId?: string) => {
  const { data, isLoading, isValidating, mutate } = useGetDelphiInstallsService(
    hostId,
    {
      refreshInterval: (latest?: DelphiInstall[]) =>
        latest?.some((i) => isInstallOpen(i.status)) ? 10_000 : 0,
      revalidateOnFocus: true
    }
  )

  return {
    installs: data ?? [],
    getInstalls: mutate,
    loadingInstalls: isLoading,
    refreshingInstalls: isValidating
  }
}
