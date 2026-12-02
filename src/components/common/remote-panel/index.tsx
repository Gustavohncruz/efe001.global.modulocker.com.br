import { useEffect, useState, type FC } from 'react'
import { Switch } from '@/components/form'
import { useTheme } from '@/theme'
import { ArgusScreen } from './argus-screen'
import type { ArgusPoint } from './helpers'

export interface RemotePanelServices {
  useStream: (
    serialNumber: string,
    active: boolean
  ) => { frameDataUrl: string | null }
  useControl: () => {
    setArgusEnabled: (
      serialNumber: string,
      enabled: boolean
    ) => Promise<unknown>
    loadingArgusControl: boolean
    sendArgusClick: (
      serialNumber: string,
      x: number,
      y: number
    ) => Promise<unknown>
  }
}

interface RemotePanelProps {
  serialNumber: string
  services: RemotePanelServices
}

/**
 * @param services hooks de quadro e de controle do espelhamento do equipamento;
 * precisa ser uma referência estável (constante de módulo)
 */
const RemotePanel: FC<RemotePanelProps> = ({
  serialNumber,
  services
}) => {
  const { theme } = useTheme()

  const [active, setActive] = useState(false)

  const { setArgusEnabled, loadingArgusControl, sendArgusClick } =
    services.useControl()
  const { frameDataUrl } = services.useStream(serialNumber, active)

  useEffect(() => {
    setActive(false)
    return () => {
      if (serialNumber) setArgusEnabled(serialNumber, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  const handleToggle = async () => {
    if (!serialNumber) return
    const next = !active
    setActive(next)
    await setArgusEnabled(serialNumber, next)
  }

  const handleTap = ({ x, y }: ArgusPoint) => {
    if (!serialNumber || !active) return
    sendArgusClick(serialNumber, x, y)
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Switch
          label={active ? 'Espelhamento ligado' : 'Espelhamento desligado'}
          checked={active}
          onCheck={handleToggle}
          disabled={!serialNumber || loadingArgusControl}
        />
        <span className="text-[13px]" style={{ color: theme.text.secondary }}>
          {serialNumber}
        </span>
      </div>

      <div className="min-h-0 flex-1">
        <ArgusScreen
          frameDataUrl={active ? frameDataUrl : null}
          active={active}
          onTap={handleTap}
        />
      </div>

      <p className="text-xs" style={{ color: theme.text.opacity }}>
        Clique na tela espelhada para enviar um toque ao dispositivo.
      </p>
    </div>
  )
}

export { RemotePanel }
export { ArgusScreen } from './argus-screen'
export type { ArgusPoint } from './helpers'
