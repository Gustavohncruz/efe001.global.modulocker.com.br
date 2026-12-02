import { useState } from 'react'
import toast from 'react-hot-toast'
import { useServicesAtrioOperations } from '../services'
import type { TAndroidSettingsScreen } from '../types'

export const ANDROID_SCREENS: {
  screen: TAndroidSettingsScreen
  label: string
}[] = [
  { screen: 'network', label: 'Rede' },
  { screen: 'system', label: 'Sistema' },
  { screen: 'modulocker', label: 'Modulocker' }
]

const errorMessage = (error: Error) => error.message

/**
 * @returns a abertura das telas de configuração do Android, que só sai depois
 * de `confirmOpenSettings`
 */
export const useDeviceOperations = (serialNumber: string) => {
  const [running, setRunning] = useState(false)
  const [confirmScreen, setConfirmScreen] =
    useState<TAndroidSettingsScreen | null>(null)

  const { openAndroidSettings } = useServicesAtrioOperations()

  const track = <T>(request: Promise<T>) => {
    setRunning(true)
    return request.finally(() => setRunning(false))
  }

  const confirmOpenSettings = () => {
    if (!confirmScreen) return
    toast
      .promise(
        track(openAndroidSettings({ serialNumber, screen: confirmScreen })),
        {
          loading: 'Abrindo a tela no equipamento...',
          success: 'Tela aberta no equipamento.',
          error: errorMessage
        }
      )
      .catch(() => undefined)
      .finally(() => setConfirmScreen(null))
  }

  return {
    running,
    confirmScreen,
    askOpenSettings: setConfirmScreen,
    cancelOpenSettings: () => setConfirmScreen(null),
    confirmOpenSettings
  }
}
