import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  UhuraOutboxDiscarded,
  UhuraOutboxPending,
  UhuraParkingMoved,
  UhuraParkingPeek,
  UhuraPurged,
  UhuraRelayState,
  UhuraRepublished,
  UhuraRetired,
  UhuraRetireMode,
  UhuraSelection,
  UhuraSnapshot,
  UhuraStationReply
} from '@/pages/environment/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/uhura'

const stationPath = (station: string) =>
  `${BASE}/${encodeURIComponent(station)}`

const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

export const useGetUhuraService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet({ url: BASE }, undefined, options)

  return { data: data as UhuraSnapshot | undefined, ...rest }
}

/** Espiar o parking não consome a mensagem. */
export const useGetUhuraParkingService = (
  station?: string,
  domain?: string,
  group?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${stationPath(station ?? '')}/parking`,
      params: { domain, group, limit: 200 }
    },
    undefined,
    { enabled: !!station && !!domain && !!group, ...options }
  )

  return {
    data: data as UhuraStationReply<UhuraParkingPeek> | undefined,
    ...rest
  }
}

export const useGetUhuraOutboxPendingService = (
  station?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${stationPath(station ?? '')}/outbox/pending`,
      params: { limit: 200 }
    },
    undefined,
    { enabled: !!station, ...options }
  )

  return {
    data: data as UhuraStationReply<UhuraOutboxPending> | undefined,
    ...rest
  }
}

/** O ews038 devolve o arquivo da station como anexo (`.json` ou `.ndjson`). */
export const useExportUhuraParkingService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'GET')

  const exportParking = async (
    station: string,
    domain: string,
    group: string,
    filename: string
  ) => {
    const blob = (await mutate({
      url: `${stationPath(station)}/parking/export`,
      params: { domain, group },
      responseType: 'blob'
    })) as Blob | undefined

    if (blob) downloadBlob(blob, filename)
  }

  return { mutate: exportParking, ...rest }
}

/** As ações sobre o barramento: cada uma pede motivo, que vai para o log do ews038. */
export const usePostUhuraActionsService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const post = async <T>(url: string, data: Record<string, unknown>) =>
    (await mutate({ url, data })) as UhuraStationReply<T>

  const actions = {
    replayParking: (
      station: string,
      domain: string,
      group: string,
      selection: UhuraSelection<string>,
      reason: string
    ) =>
      post<UhuraParkingMoved>(`${stationPath(station)}/parking/replay`, {
        domain,
        group,
        ...selection,
        reason
      }),
    discardParking: (
      station: string,
      domain: string,
      group: string,
      selection: UhuraSelection<string>,
      reason: string
    ) =>
      post<UhuraParkingMoved>(`${stationPath(station)}/parking/discard`, {
        domain,
        group,
        ...selection,
        reason
      }),
    republishOutbox: (
      station: string,
      selection: UhuraSelection<number>,
      reason: string
    ) =>
      post<UhuraRepublished>(`${stationPath(station)}/outbox/republish`, {
        ...selection,
        reason
      }),
    discardOutbox: (station: string, id: number, reason: string) =>
      post<UhuraOutboxDiscarded>(`${stationPath(station)}/outbox/discard`, {
        id,
        reason
      }),
    purgeQueue: (
      station: string,
      domain: string,
      group: string,
      reason: string
    ) =>
      post<UhuraPurged>(`${stationPath(station)}/queues/purge`, {
        domain,
        group,
        reason
      }),
    retireQueue: (
      station: string,
      domain: string,
      mode: UhuraRetireMode,
      reason: string
    ) =>
      post<UhuraRetired>(`${stationPath(station)}/queues/retire`, {
        domain,
        mode,
        reason
      }),
    setRelay: (station: string, pause: boolean, reason: string) =>
      post<UhuraRelayState>(
        `${stationPath(station)}/relay/${pause ? 'pause' : 'resume'}`,
        { reason }
      ),
    setConsumers: (
      station: string,
      domain: string,
      group: string,
      pause: boolean,
      reason: string
    ) =>
      post<Record<string, unknown>>(
        `${stationPath(station)}/consumers/${pause ? 'pause' : 'resume'}`,
        { domain, group, reason }
      )
  }

  return { actions, ...rest }
}

export type UhuraActionsApi = ReturnType<
  typeof usePostUhuraActionsService
>['actions']
