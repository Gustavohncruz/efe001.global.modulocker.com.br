import type { FC } from 'react'
import { Tooltip } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import type { ParkBridgeState } from '../types'

interface BridgeMapProps {
  bridges: ParkBridgeState[]
}

/**
 * Mapa de bridges por endereço no barramento. Mostra de relance quais módulos
 * caíram — informação que hoje só existe abrindo o painel de controle.
 */
const BridgeMap: FC<BridgeMapProps> = ({ bridges }) => {
  const { theme } = useTheme()

  if (!bridges?.length) return null

  return (
    <div className="flex flex-row gap-1.5 flex-wrap">
      {bridges.map((bridge) => {
        const cor = bridge.online ? theme.text.success : theme.text.error

        const titulo = [
          bridge.description || `Módulo ${bridge.address}`,
          bridge.online ? 'online' : 'offline',
          !bridge.enroled && 'não matriculada',
          bridge.errorRate > 0 && `erro de barramento ${bridge.errorRate}`
        ]
          .filter(Boolean)
          .join(' · ')

        return (
          <Tooltip key={bridge.address} text={titulo}>
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-medium"
              style={{
                borderColor: withAlpha(cor, 0.35),
                backgroundColor: withAlpha(cor, 0.1),
                color: theme.text.primary
              }}
            >
              <span
                className="rounded-full"
                style={{ width: 6, height: 6, backgroundColor: cor }}
              />
              {bridge.address}
            </span>
          </Tooltip>
        )
      })}
    </div>
  )
}

export { BridgeMap }
