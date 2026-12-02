import { useMutate } from '@/hooks/useHttpRequest'
import type {
  IDeviceBlockUnblock,
  IDeviceDriverRestore,
  IDeviceHistoryResponse,
  IDeviceStatusQueueResponse,
  IGetDevicesResponse,
  IGetStatusPayload,
  IProcedureStatusResponse
} from '@/pages/condominiums/control-panel/types'

/** Pede a leitura de status ao dispositivo via MQTT; o status volta na resposta. */
export const usePostGetStatus = () => {
  const { mutate, ...rest } = useMutate('/mqtt/system-status-read', 'POST')

  const postGetStatus = async (data: IGetStatusPayload) =>
    (await mutate({ data })) as IProcedureStatusResponse | undefined

  return { mutate: postGetStatus, ...rest }
}

/** Busca o último status enfileirado do dispositivo. */
export const useGetDeviceStatus = () => {
  const { mutate, ...rest } = useMutate('/queue-status/devices', 'GET')

  const getDeviceStatus = async (serialNumber: string) =>
    (await mutate({ url: `/queue-status/devices/${serialNumber}` })) as
      | IDeviceStatusQueueResponse
      | undefined

  return { mutate: getDeviceStatus, ...rest }
}

/** Lista as amostras (datas) do histórico de status do dispositivo. */
export const useGetDeviceHistory = () => {
  const { mutate, data, ...rest } = useMutate('/device-status-cache', 'GET')

  const getDeviceHistory = async (serialNumber: string) =>
    (await mutate({ url: `/device-status-cache/${serialNumber}` })) as
      | IDeviceHistoryResponse
      | undefined

  return { data: data as IDeviceHistoryResponse | undefined, mutate: getDeviceHistory, ...rest }
}

/** Normaliza (restore) os boxes informados por tag via MQTT. */
export const usePostDriverRestore = () => {
  const { mutate, ...rest } = useMutate('/mqtt/driver-restore', 'POST')

  const postDriverRestore = async (data: IDeviceDriverRestore) =>
    await mutate({ data })

  return { mutate: postDriverRestore, ...rest }
}

/** Bloqueia/desbloqueia os boxes informados por tag via MQTT. */
export const usePostBlockUnblock = () => {
  const { mutate, ...rest } = useMutate('/mqtt/driver-block-unblock', 'POST')

  const postBlockUnblock = async (data: IDeviceBlockUnblock) =>
    await mutate({ data })

  return { mutate: postBlockUnblock, ...rest }
}

/** Recupera o snapshot completo de status de uma amostra do histórico. */
export const useGetStatusHistory = () => {
  const { mutate, data, ...rest } = useMutate(
    '/device-status-cache/history',
    'GET'
  )

  const getStatusHistory = async (historyId: string) =>
    (await mutate({ url: `/device-status-cache/history/${historyId}` })) as
      | IGetDevicesResponse
      | undefined

  return { data: data as IGetDevicesResponse | undefined, mutate: getStatusHistory, ...rest }
}
