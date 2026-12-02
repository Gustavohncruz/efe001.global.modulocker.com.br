import type { FC } from 'react'
import { IconChevronRight, IconTimeline } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'
import { MONO_FONT } from '../meta/view'
import type { ParkHealthDevice } from '../types'
import {
  corDaSeveridade,
  desdeQuando,
  resumoPendencias,
  rotuloDoEstado,
  severidadeDoEstado
} from '../helpers'

interface DeviceCardProps {
  device: ParkHealthDevice
  onOpenPanel: (serialNumber: string) => void
  onOpenPolling: (device: ParkHealthDevice) => void
}

/** Card de dispositivo afetado (mobile), com CTA de largura total. */
const DeviceCard: FC<DeviceCardProps> = ({
  device,
  onOpenPanel,
  onOpenPolling
}) => {
  const { theme } = useTheme()
  const cor = theme.text[corDaSeveridade(severidadeDoEstado(device.estado))]

  const botao =
    'flex-1 inline-flex items-center justify-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer bg-transparent'

  return (
    <div
      className="p-3.5 rounded-[13px] text-left border"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
        borderLeft: `3px solid ${cor}`
      }}
    >
      <div className="flex flex-row items-center justify-between gap-2">
        <span
          className="text-xs font-medium"
          style={{ fontFamily: MONO_FONT, color: theme.text.opacity }}
        >
          {device.serialNumber}
        </span>

        <span
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full shrink-0"
          style={{ backgroundColor: withAlpha(cor, 0.12) }}
        >
          <span className="rounded-full" style={{ width: 5, height: 5, backgroundColor: cor }} />
          <span className="text-[11px] font-medium" style={{ color: cor }}>
            {rotuloDoEstado(device.estado)}
          </span>
        </span>
      </div>

      <p className="text-sm font-semibold mt-2" style={{ color: theme.text.primary }}>
        {device.description || device.serialNumber}
      </p>

      <p className="text-xs mt-0.5" style={{ color: theme.text.opacity }}>
        {resumoPendencias(device).join(' · ') || 'Sem pendências'}
      </p>

      <p
        className="text-xs mt-0.5"
        style={{
          color: device.naoRespondeuPolling ? theme.text.error : theme.text.opacity
        }}
      >
        Última comunicação {desdeQuando(device.statusAt)}
      </p>

      <div className="flex flex-row gap-2 mt-3">
        <button
          className={botao}
          style={{ borderColor: theme.border.secondary, color: theme.text.primary }}
          onClick={() => onOpenPolling(device)}
        >
          <IconTimeline size={16} />
          Polling
        </button>

        <button
          className={botao}
          style={{ borderColor: theme.border.secondary, color: theme.text.primary }}
          onClick={() => onOpenPanel(device.serialNumber)}
        >
          Painel
          <IconChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

export { DeviceCard }
