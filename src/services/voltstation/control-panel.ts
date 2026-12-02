import { useMutate } from '@/hooks/useHttpRequest'
import type {
  IVoltsActionSerial,
  IVoltsDeviceStatusResponse
} from '@/pages/voltstation/types'

export const usePostVoltsDeviceStatusService = () => {
  const { data, mutate, ...rest } = useMutate(
    '/voltstation/actions/device-status',
    'POST'
  )

  const postDeviceStatus = async (payload: IVoltsActionSerial) =>
    (await mutate({ data: payload })) as IVoltsDeviceStatusResponse

  return { data: data as IVoltsDeviceStatusResponse, mutate: postDeviceStatus, ...rest }
}

export const usePostVoltsResetAppService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/actions/app-reset', 'POST')

  const postResetApp = async (payload: IVoltsActionSerial) =>
    await mutate({ data: payload })

  return { mutate: postResetApp, ...rest }
}

export const usePostVoltsResetLinuxService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/actions/linux-reset',
    'POST'
  )

  const postResetLinux = async (payload: IVoltsActionSerial) =>
    await mutate({ data: payload })

  return { mutate: postResetLinux, ...rest }
}
