import { useState } from 'react'
import {
  useExportUhuraParkingService,
  useGetUhuraOutboxPendingService,
  useGetUhuraParkingService,
  useGetUhuraService,
  useGetUhuraSyncablesService,
  usePostUhuraActionsService
} from '@/services/environment'

/** O retrato do barramento é relido a cada 15 s, como no painel de origem. */
const UHURA_REFRESH_MS = 15_000

export const useServicesGetUhura = () => {
  const { data, isLoading, isValidating, mutate } = useGetUhuraService({
    refreshInterval: UHURA_REFRESH_MS,
    revalidateOnFocus: true
  })

  return {
    uhura: data,
    getUhura: mutate,
    loadingUhura: isLoading,
    refreshingUhura: isValidating
  }
}

/**
 * @param enabled só busca com a visão de syncables aberta
 */
export const useServicesGetUhuraSyncables = (enabled: boolean) => {
  const [syncablesAt, setSyncablesAt] = useState(0)
  const { data, isLoading, isValidating, mutate } = useGetUhuraSyncablesService(
    {
      enabled,
      refreshInterval: UHURA_REFRESH_MS,
      revalidateOnFocus: true,
      onSuccess: () => setSyncablesAt(Date.now())
    }
  )

  return {
    syncables: data,
    syncablesAt,
    getSyncables: mutate,
    loadingSyncables: isLoading,
    refreshingSyncables: isValidating
  }
}

export const useServicesGetUhuraParking = (
  station?: string,
  domain?: string,
  group?: string
) => {
  const { data, error, isLoading, isValidating, mutate } =
    useGetUhuraParkingService(station, domain, group)

  return {
    parking: data?.result ?? null,
    parkingError: error,
    getParking: mutate,
    loadingParking: isLoading,
    refreshingParking: isValidating
  }
}

export const useServicesGetUhuraOutbox = (station?: string) => {
  const { data, error, isLoading, isValidating, mutate } =
    useGetUhuraOutboxPendingService(station)

  return {
    outbox: data?.result ?? null,
    outboxError: error,
    getOutbox: mutate,
    loadingOutbox: isLoading,
    refreshingOutbox: isValidating
  }
}

export const useServicesExportUhuraParking = () => {
  const { mutate, isLoading } = useExportUhuraParkingService()

  return { exportParking: mutate, exportingParking: isLoading }
}

export const useServicesUhuraActions = () => {
  const { actions, isLoading } = usePostUhuraActionsService()

  return { uhuraActions: actions, runningUhuraAction: isLoading }
}
