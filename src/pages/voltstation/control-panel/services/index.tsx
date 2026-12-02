/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetVoltsDevicesForcedSettingsService,
  useGetVoltsDevicesService,
  usePostVoltsDeviceStatusService,
  usePostVoltsDevicesWriteSettingsService,
  usePostVoltsResetAppService,
  usePostVoltsResetLinuxService
} from '@/services/voltstation'
import type { IVoltsDeviceResponse } from '@/pages/voltstation/types'

/** Lista de dispositivos usada no seletor da Voltstation. */
export const useServicesVoltsDeviceList = () => {
  const {
    data: { data: devicesData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsDevicesService(undefined)

  return {
    devicesData: devicesData as IVoltsDeviceResponse[] | undefined,
    loadingDevices: isLoading || isValidating
  }
}

/** Ações de controle do painel: status do dispositivo, reset do app e do Linux. */
export const useServicesVoltsControlPanel = () => {
  const {
    data: statusData,
    mutate: postDeviceStatus,
    isLoading: loadingStatus
  } = usePostVoltsDeviceStatusService()

  const { mutate: postResetApp, isLoading: loadingResetApp } =
    usePostVoltsResetAppService()

  const { mutate: postResetLinux, isLoading: loadingResetLinux } =
    usePostVoltsResetLinuxService()

  return {
    statusData,
    postDeviceStatus,
    loadingStatus,
    postResetApp,
    loadingResetApp,
    postResetLinux,
    loadingResetLinux
  }
}

/** Leitura/escrita das DraftSettings do dispositivo. */
export const useServicesVoltsDraftSettings = () => {
  const { mutate: postDevicesWriteSettings, isLoading: loadingWriteSettings } =
    usePostVoltsDevicesWriteSettingsService()

  const { mutate: getDevicesForcedSettings, isLoading: loadingForcedSettings } =
    useGetVoltsDevicesForcedSettingsService()

  return {
    postDevicesWriteSettings,
    loadingWriteSettings,
    getDevicesForcedSettings,
    loadingForcedSettings
  }
}
